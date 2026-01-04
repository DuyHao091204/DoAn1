import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

/* ===============================
   TYPES
================================ */
type ImageQuality = "UNKNOWN" | "GOOD" | "WARN" | "BAD";

/* ===============================
   CAMERA MODAL
================================ */
function CameraModal({
  onCapture,
  onClose,
}: {
  onCapture: (file: File) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: true })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      })
      .catch(() => {
        alert("Không thể truy cập camera");
        onClose();
      });

    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [onClose]);

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
      onCapture(file);
    }, "image/jpeg");
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-900 p-4 rounded-lg space-y-3 w-[420px]">
        <video ref={videoRef} autoPlay className="w-full rounded" />
        <div className="flex justify-between">
          <button
            onClick={capture}
            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded text-sm"
          >
            Chụp
          </button>
          <button
            onClick={onClose}
            className="bg-red-700 hover:bg-gray-600 px-4 py-2 rounded text-sm"
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===============================
   MAIN PAGE
================================ */
export default function UploadBillPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [showCamera, setShowCamera] = useState(false);
  const [imageQuality, setImageQuality] = useState<ImageQuality>("UNKNOWN");
  const [qualityMsg, setQualityMsg] = useState<string[]>([]);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const navigate = useNavigate();

  /* ===============================
     HANDLE FILE / CAPTURE
  ================================ */
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    const url = URL.createObjectURL(f);
    setFile(f);
    setPreview(url);
    validateImage(url);
  };

  const handleCapture = (f: File) => {
    const url = URL.createObjectURL(f);
    setFile(f);
    setPreview(url);
    setShowCamera(false);
    validateImage(url);
  };

  /* ===============================
     IMAGE VALIDATION (RULE-BASED)
  ================================ */
  const validateImage = (src: string) => {
    const img = new Image();
    img.src = src;

    img.onload = () => {
      const warnings: string[] = [];
      let score = 0;

      // 1️⃣ Resolution
      if (img.width < 800 || img.height < 800) {
        warnings.push("Ảnh có độ phân giải thấp");
      } else score++;

      // 2️⃣ Orientation
      if (img.height < img.width) {
        warnings.push("Ảnh có thể bị xoay ngang");
      } else score++;

      // 3️⃣ Brightness
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, img.width, img.height).data;

      let brightness = 0;
      for (let i = 0; i < data.length; i += 4) {
        brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
      }
      brightness /= data.length / 4;

      if (brightness < 80) {
        warnings.push("Ảnh thiếu sáng");
      } else score++;

      // 4️⃣ Final score
      if (score >= 3) setImageQuality("GOOD");
      else if (score === 2) setImageQuality("WARN");
      else setImageQuality("BAD");

      setQualityMsg(warnings);
    };
  };

  /* ===============================
     OCR WORKFLOW
  ================================ */
  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);

    try {
      // 1️⃣ OCR
      const formData = new FormData();
      formData.append("file", file);

      const ocrRes = await fetch("http://localhost:3000/ocr/upload", {
        method: "POST",
        body: formData,
      });

      const ocrJson = await ocrRes.json();
      if (!ocrRes.ok) {
        alert("Lỗi OCR");
        return;
      }

      // 2️⃣ PREPARE PO
      const prepareRes = await fetch("http://localhost:3000/ocr/prepare-po", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ocrJson.data),
      });

      const prepareJson = await prepareRes.json();
      if (!prepareRes.ok) {
        alert("Lỗi chuẩn bị đơn nhập");
        return;
      }

      // 3️⃣ REVIEW BILL
      navigate("/review-bill", {
        state: {
          ocrData: prepareJson.data,
          previewImage: preview,
          imageQuality,
          imageWarnings: qualityMsg,
        },
      });
    } catch (err) {
      console.error(err);
      alert("Không thể xử lý hóa đơn");
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     RENDER
  ================================ */
  return (
    <div className="max-w-5xl">
      <h2 className="text-2xl font-semibold mb-4">Upload Hóa Đơn (OCR)</h2>

      {showCamera && (
        <CameraModal
          onCapture={handleCapture}
          onClose={() => setShowCamera(false)}
        />
      )}

      <div className="bg-gray-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LEFT */}
        <div className="space-y-4">
          <div className="flex gap-3">
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFile}
              className="block w-full text-sm text-gray-200
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-600 file:text-white
                hover:file:bg-blue-700"
            />

            <button
              onClick={() => setShowCamera(true)}
              className="px-4 py-2 rounded-md bg-green-600 hover:bg-green-700 text-sm font-medium"
            >
              Chụp ảnh
            </button>
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading || imageQuality === "BAD"}
            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            {loading ? "Đang xử lý OCR..." : "Scan bằng OCR"}
          </button>

          {preview && (
            <div className="w-full h-56 rounded-lg overflow-hidden border border-gray-700">
              <img
                src={preview}
                alt="preview"
                className="w-full h-full object-contain bg-black"
              />
            </div>
          )}

          {imageQuality !== "UNKNOWN" && (
            <div
              className={`text-sm rounded p-3 ${
                imageQuality === "GOOD"
                  ? "bg-green-900 text-green-300"
                  : imageQuality === "WARN"
                  ? "bg-yellow-900 text-yellow-300"
                  : "bg-red-900 text-red-300"
              }`}
            >
              <b>Đánh giá ảnh:</b>{" "}
              {imageQuality === "GOOD"
                ? "Ảnh đạt yêu cầu OCR"
                : imageQuality === "WARN"
                ? "Ảnh có thể gây sai OCR"
                : "Ảnh không đủ điều kiện OCR"}
              {qualityMsg.length > 0 && (
                <ul className="list-disc list-inside mt-1 text-xs">
                  {qualityMsg.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300 space-y-3">
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            📸 Hướng dẫn chụp ảnh hóa đơn
          </h3>

          <ul className="list-disc list-inside space-y-1">
            <li>Đặt hóa đơn phẳng, không gấp mép</li>
            <li>Chụp vuông góc, không nghiêng</li>
            <li>Ảnh rõ nét, không rung tay</li>
            <li>Ánh sáng đều, tránh bóng</li>
            <li>Chụp đầy đủ hóa đơn</li>
          </ul>

          {/* ===== IMAGE EXAMPLE ===== */}
          <div className="mt-3">
            <p className="text-xs text-gray-400 mb-1">Ví dụ ảnh chụp đúng:</p>
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              <img
                src="/bill-good.jpg"
                alt="Ví dụ ảnh chụp hóa đơn đúng"
                onClick={() => setZoomImage("/bill-good.jpg")}
                className="w-full max-h-64 object-contain bg-black rounded"
              />
              <p className="text-[11px] text-gray-500 mt-1">
                Ảnh minh họa – bấm để xem kích thước đầy đủ
              </p>
            </div>
            {/* <p className="text-[11px] text-gray-500 mt-1">
              Ảnh chụp đủ sáng, hóa đơn thẳng, nền sáng
            </p> */}
          </div>

          <div className="border-t border-gray-700 pt-3">
            <p className="text-yellow-400 font-medium">⚠️ Lưu ý</p>
            <p className="text-xs text-gray-400 mt-1">
              OCR chỉ hỗ trợ trích xuất dữ liệu. Người dùng cần kiểm tra lại
              thông tin trước khi tạo đơn nhập.
            </p>
          </div>
        </div>
      </div>

      {zoomImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setZoomImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            {/* Nút đóng */}
            <button
              className="absolute -top-3 -right-3 bg-gray-800 hover:bg-gray-700
                   text-white rounded-full w-8 h-8 flex items-center justify-center"
              onClick={() => setZoomImage(null)}
            >
              ✕
            </button>

            {/* Ảnh phóng to */}
            <img
              src={zoomImage}
              alt="Phóng to ảnh hóa đơn"
              className="max-w-full max-h-[90vh] object-contain rounded shadow-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
