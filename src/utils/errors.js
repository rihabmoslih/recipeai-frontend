export function errorMessage(err) {
  if (!err.response) {
    return "Impossible de joindre le serveur. Vérifie que la gateway est démarrée.";
  }
  const { status, data } = err.response;
  if (status === 503) return "Service momentanément indisponible, réessaie dans un instant.";
  if (data && data.message) return data.message;
  return "Erreur " + status;
}