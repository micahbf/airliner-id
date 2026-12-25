import Foundation
import Vision
import AppKit
for path in CommandLine.arguments.dropFirst() {
    guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let req = VNGenerateObjectnessBasedSaliencyImageRequest()
    try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([req])
    var minX = 1.0, minY = 1.0, maxX = 0.0, maxY = 0.0
    for o in (req.results?.first?.salientObjects ?? []) { let b = o.boundingBox; minX = min(minX, b.minX); maxX = max(maxX, b.maxX); minY = min(minY, 1 - b.maxY); maxY = max(maxY, 1 - b.minY) }
    print("\(path)\t\(minX) \(minY) \(maxX) \(maxY)")
}
