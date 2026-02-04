import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "../../api/axios";

const DownloadHistory = () => {
  const navigate = useNavigate();
  const { isPremium } = useAuth();

  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axios.get("/download/history");

      if (data?.success) {
        setDownloads(data.downloads || []);
      }
    } catch {
      setError("Failed to load download history");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/");
      return;
    }

    if (!isPremium) {
      navigate("/expenses");
      return;
    }

    fetchHistory();
  }, [isPremium, navigate, fetchHistory]);

  const handleDownload = (fileUrl) => {
    window.location.href = fileUrl;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[80vh]">
        <div className="text-xl text-gray-600">Loading history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">
            Download History
          </h2>
          <button
            onClick={fetchHistory}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition"
          >
            Refresh
          </button>
        </div>

        {downloads.length === 0 ? (
          <div className="text-center py-12 text-gray-600">
            No downloads yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead>
                <tr className="bg-gray-100 border-b">
                  <th className="py-3 px-6 text-left">#</th>
                  <th className="py-3 px-6 text-left">Filename</th>
                  <th className="py-3 px-6 text-left">Downloaded On</th>
                  <th className="py-3 px-6 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {downloads.map((item, index) => (
                  <tr
                    key={item.id}
                    className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                  >
                    <td className="py-3 px-6">{index + 1}</td>
                    <td className="py-3 px-6 font-medium">
                      {item.filename}
                    </td>
                    <td className="py-3 px-6 text-gray-600">
                      {new Date(item.downloadedAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-6 text-center">
                      <button
                        onClick={() => handleDownload(item.fileUrl)}
                        className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition text-sm"
                      >
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default DownloadHistory;
