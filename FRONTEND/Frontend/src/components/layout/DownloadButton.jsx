import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

const DownloadButton = () => {
  const { isPremium } = useAuth();
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!isPremium || downloading) return;

    setDownloading(true);

    try {
      const { data } = await axios.post("/download/expenses");

      if (data?.success && data?.fileUrl) {
        const link = document.createElement("a");
        link.href = data.fileUrl;
        link.download = data.filename || "expenses.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        console.log("Download started:", data.filename || "expenses.csv");
      } else {
        console.error("Failed to generate download");
      }
    } catch (error) {
      console.error("Download error:", error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={!isPremium || downloading}
      className={`px-4 py-2 rounded font-medium transition ${
        !isPremium
          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
          : downloading
          ? "bg-blue-400 text-white cursor-wait"
          : "bg-green-500 text-white hover:bg-green-600"
      }`}
    >
      {downloading ? "Generating…" : "Download Expenses"}
    </button>
  );
};

export default DownloadButton;
