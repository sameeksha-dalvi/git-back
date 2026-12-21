export default async function getScanToken(): Promise<string> {
    const response = await fetch("/api/github/scan", {
        method: "POST",
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Unable to start GitHub scan.");
    }

    return data.scanToken;
}