// mask.swift: the thing in front of each picture as a white shape: mask <in> <out.png>
import Vision
import CoreImage
import Foundation
let input = URL(fileURLWithPath: CommandLine.arguments[1])
let image = CIImage(contentsOf: input)!
let handler = VNImageRequestHandler(ciImage: image)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
let found = request.results!.first!
print(input.lastPathComponent, "instances", found.allInstances.count)
for index in found.allInstances {
	let buffer = try found.generateScaledMaskForImage(forInstances: [index], from: handler)
	let shape = CIImage(cvPixelBuffer: buffer)
	try CIContext().writePNGRepresentation(of: shape, to: URL(fileURLWithPath: CommandLine.arguments[2] + "-\(index).png"), format: .L8, colorSpace: CGColorSpace(name: CGColorSpace.linearGray)!)
}
