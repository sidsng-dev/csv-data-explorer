import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5001/api",
});

export const uploadCsv = async (file) => {
  const formData = new FormData();

  formData.append("file", file);

  const response = await api.post(
    "/csv/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

export default api;