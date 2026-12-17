// Tách nền ảnh máy (giữ cả bàn tay) bằng Vision của macOS, xuất PNG nền trong suốt.
// Không đổi màu máy: chỉ làm sáng nhẹ vùng tối. Chủ thể chạm mép dưới ảnh gốc (cổ tay) thì giữ sát mép dưới.
// Cách dùng: tach <ảnh gốc> <ảnh ra.jpg | ảnh ra.png>
import Foundation
import Vision
import CoreImage
import CoreImage.CIFilterBuiltins

let args = CommandLine.arguments
let ctx = CIContext()
guard let source = CIImage(contentsOf: URL(fileURLWithPath: args[1]), options: [.applyOrientationProperty: true]) else { fatalError("không đọc được ảnh") }
let handler = VNImageRequestHandler(ciImage: source)
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { print("KHONG_TIM_THAY_CHU_THE"); exit(2) }
var mask = CIImage(cvPixelBuffer: try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler))

// Làm mép gọn: lấp lỗ nhỏ, cắt rõ rồi làm mềm 1 chút để không răng cưa
mask = mask.applyingFilter("CIMorphologyMaximum", parameters: ["inputRadius": 4])
  .applyingFilter("CIMorphologyMinimum", parameters: ["inputRadius": 4])
  // Vùng Vision chắc từ 50% trở lên thì giữ hẳn, dưới 15% thì bỏ, ở giữa thì mờ dần. Giữ giá trị trong 0…1 để không làm cháy màu.
  .applyingFilter("CIColorMatrix", parameters: ["inputRVector": CIVector(x: 2.857, y: 0, z: 0, w: 0), "inputGVector": CIVector(x: 0, y: 2.857, z: 0, w: 0),
    "inputBVector": CIVector(x: 0, y: 0, z: 2.857, w: 0), "inputBiasVector": CIVector(x: -0.43, y: -0.43, z: -0.43, w: 0)])
  .applyingFilter("CIColorClamp")
  .applyingGaussianBlur(sigma: 1.2).applyingFilter("CIColorClamp").cropped(to: source.extent)

let lift = CIFilter.highlightShadowAdjust()
lift.inputImage = source; lift.shadowAmount = 0.25; lift.highlightAmount = 1
let subject = lift.outputImage!.cropped(to: source.extent)
let cut = subject.applyingFilter("CIBlendWithMask", parameters: [kCIInputBackgroundImageKey: CIImage.empty(), kCIInputMaskImageKey: mask])

// Khung bao chủ thể
let cg = ctx.createCGImage(mask, from: source.extent, format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())!
let w = cg.width, h = cg.height
let data = CFDataGetBytePtr(cg.dataProvider!.data!)!, bpr = cg.bytesPerRow
var minX = w, minY = h, maxX = 0, maxY = 0
for y in 0..<h { for x in stride(from: 0, to: w, by: 1) where data[y * bpr + x] > 100 {
  minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y) } }
let touchesBottom = maxY >= h - 3
let pad = CGFloat(max(maxX - minX, maxY - minY)) * 0.06
// Toạ độ CoreImage tính từ dưới lên
var box = CGRect(x: CGFloat(minX) - pad, y: CGFloat(h - 1 - maxY) - (touchesBottom ? 0 : pad),
                 width: CGFloat(maxX - minX) + pad * 2, height: CGFloat(maxY - minY) + pad * (touchesBottom ? 1 : 2))
box = box.intersection(source.extent)
let scale = min(1, 1200 / max(box.width, box.height))
let out = cut.cropped(to: box).transformed(by: CGAffineTransform(translationX: -box.minX, y: -box.minY))
  .transformed(by: CGAffineTransform(scaleX: scale, y: scale))
let extent = CGRect(x: 0, y: 0, width: (box.width * scale).rounded(), height: (box.height * scale).rounded())
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
if args[2].hasSuffix(".jpg") {
  // Ảnh JPG đặt trên nền trắng, trùng màu nền trang web nên nhìn như không có nền, mà nhẹ hơn PNG nhiều
  let white = CIImage(color: .white).cropped(to: extent)
  try ctx.writeJPEGRepresentation(of: out.composited(over: white).cropped(to: extent), to: URL(fileURLWithPath: args[2]), colorSpace: srgb,
    options: [kCGImageDestinationLossyCompressionQuality as CIImageRepresentationOption: 0.82])
} else {
  try ctx.writePNGRepresentation(of: out.cropped(to: extent), to: URL(fileURLWithPath: args[2]), format: .RGBA8, colorSpace: srgb)
}
print("XONG", Int(extent.width), Int(extent.height), touchesBottom ? "sat-mep-duoi" : "")
