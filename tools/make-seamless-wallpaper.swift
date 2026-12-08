#!/usr/bin/env swift
// 将任意本地 MP4/MOV 壁纸转换为「头尾平滑叠化无缝循环 + 离线烘焙均匀柔焦」的省电 HEVC 视频
// 用法: swift tools/make-seamless-wallpaper.swift <输入视频> <输出mp4> [模糊半径sigma, 默认4.5] [叠化秒数, 默认2.0]

import Foundation
import AVFoundation
import CoreImage

let args = CommandLine.arguments
guard args.count >= 3 else {
    fputs("用法: swift tools/make-seamless-wallpaper.swift <input.mp4> <output.mp4> [blurSigma=4.5] [blendSec=2.0]\n", stderr)
    exit(1)
}

let inputURL = URL(fileURLWithPath: args[1])
let outputURL = URL(fileURLWithPath: args[2])
let blurSigma = args.count >= 4 ? (Double(args[3]) ?? 4.5) : 4.5
let blendSec = args.count >= 5 ? (Double(args[4]) ?? 2.0) : 2.0

try? FileManager.default.removeItem(at: outputURL)

let asset = AVURLAsset(url: inputURL)
guard let videoTrack = asset.tracks(withMediaType: .video).first else {
    fputs("未找到视频轨道\n", stderr)
    exit(1)
}

let naturalSize = videoTrack.naturalSize
let width = Int(naturalSize.width)
let height = Int(naturalSize.height)
let fps = videoTrack.nominalFrameRate > 0 ? videoTrack.nominalFrameRate : 25.0
let timescale: Int32 = 600
let frameDuration = CMTime(value: Int64(round(Double(timescale) / Double(fps))), timescale: timescale)

let reader = try AVAssetReader(asset: asset)
let readerOutput = AVAssetReaderTrackOutput(track: videoTrack, outputSettings: [
    kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA
])
readerOutput.alwaysCopiesSampleData = false
reader.add(readerOutput)

guard reader.startReading() else {
    fputs("读取失败: \(String(describing: reader.error))\n", stderr)
    exit(1)
}

let ciContext = CIContext(options: [.useSoftwareRenderer: false])
var allFrames: [CIImage] = []
while let sample = readerOutput.copyNextSampleBuffer() {
    if let pb = CMSampleBufferGetImageBuffer(sample) {
        allFrames.append(CIImage(cvPixelBuffer: pb))
    }
}

let total = allFrames.count
let blendCount = min(max(5, Int(round(blendSec * Double(fps)))), total / 4)
guard total >= 20 else {
    fputs("视频帧数过少: \(total)\n", stderr)
    exit(1)
}

let outCount = total - blendCount
print("读取 \(total) 帧 (\(width)x\(height) @ \(fps)fps)，叠化 \(blendCount) 帧，输出 \(outCount) 帧...")

let writer = try AVAssetWriter(outputURL: outputURL, fileType: .mp4)
let writerInput = AVAssetWriterInput(mediaType: .video, outputSettings: [
    AVVideoCodecKey: AVVideoCodecType.hevc,
    AVVideoWidthKey: width,
    AVVideoHeightKey: height,
    AVVideoCompressionPropertiesKey: [
        AVVideoAverageBitRateKey: 2_000_000,
        AVVideoExpectedSourceFrameRateKey: fps
    ]
])
writerInput.expectsMediaDataInRealTime = false

let adaptor = AVAssetWriterInputPixelBufferAdaptor(
    assetWriterInput: writerInput,
    sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: width,
        kCVPixelBufferHeightKey as String: height
    ]
)
writer.add(writerInput)

guard writer.startWriting() else {
    fputs("写入初始化失败: \(String(describing: writer.error))\n", stderr)
    exit(1)
}
writer.startSession(atSourceTime: .zero)

let extent = CGRect(x: 0, y: 0, width: width, height: height)
func bakeBlur(_ img: CIImage) -> CIImage {
    guard blurSigma > 0 else { return img }
    return img.clampedToExtent()
        .applyingFilter("CIGaussianBlur", parameters: [kCIInputRadiusKey: blurSigma])
        .cropped(to: extent)
}

let mainCount = outCount - blendCount
for i in 0..<outCount {
    while !writerInput.isReadyForMoreMediaData { Thread.sleep(forTimeInterval: 0.005) }
    let outImg: CIImage
    if i < mainCount {
        outImg = bakeBlur(allFrames[i + blendCount])
    } else {
        let j = i - mainCount
        let linear = Double(j + 1) / Double(blendCount + 1)
        let smooth = linear * linear * (3.0 - 2.0 * linear)
        let blended = allFrames[mainCount + blendCount + j].applyingFilter("CIDissolveTransition", parameters: [
            kCIInputTargetImageKey: allFrames[j],
            kCIInputTimeKey: smooth
        ])
        outImg = bakeBlur(blended)
    }

    var pb: CVPixelBuffer?
    if let pool = adaptor.pixelBufferPool { CVPixelBufferPoolCreatePixelBuffer(nil, pool, &pb) }
    guard let pixelBuffer = pb else { exit(1) }
    ciContext.render(outImg, to: pixelBuffer, bounds: extent, colorSpace: CGColorSpaceCreateDeviceRGB())
    adaptor.append(pixelBuffer, withPresentationTime: CMTimeMultiply(frameDuration, multiplier: Int32(i)))
}

writerInput.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()

if writer.status != .completed {
    fputs("编码失败: \(String(describing: writer.error))\n", stderr)
    exit(1)
}
print("完成！已输出无缝柔焦壁纸: \(outputURL.path)")
