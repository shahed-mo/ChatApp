export const uploadToCloudinary = async (file) => {
  const formData = new FormData();

  formData.append("file", file);
 formData.append("upload_preset", "react_chat");

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/df13gsltz/image/upload",
    {
      method: "POST",
      body: formData,
    }
  );

//   const res =
  const data = await res.json();
  return data.secure_url;
};