import apiBase from "../config/apiBase";

export async function addFavoriteJob(jobId: string) {
  const res = await fetch(`${apiBase}/favorites/${jobId}`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to add to favorites");
}

export async function removeFavoriteJob(jobId: string) {
  const res = await fetch(`${apiBase}/favorites/${jobId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error("Failed to remove from favorites");
}
