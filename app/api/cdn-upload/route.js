export async function POST(request) {
  const dataSubmit = await request.formData();
  const response = await fetch(process.env.NEXT_PUBLIC_ENV_CDN_UPLOAD_URL, {
    method: "POST",
    body: dataSubmit,
  });
  if (response.ok) {
    return response;
  } else {
    console.log("error here");
    throw new Error("Request failed with status: " + response.status);
  }
}
