export async function askAgent(question: string, sessionId: string) {
  const res = await fetch("http://localhost:8000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, session_id: sessionId, model: "gpt-4.1-mini" }),
  });
  return res.json();
}

export async function uploadDoc(file: File) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("http://localhost:8000/upload-doc", {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function listDocs() {
  const res = await fetch("http://localhost:8000/list-docs");
  return res.json();
}

export async function deleteDoc(fileId: number) {
  const res = await fetch("http://localhost:8000/delete-doc", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ file_id: fileId }),
  });
  return res.json();
}
