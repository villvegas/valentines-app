
export const uploadToGoogleDrive = async (base64Image: string, timestamp: number): Promise<boolean> => {
  // Esta URL es la que obtendrás al publicar tu Google Apps Script
  const DRIVE_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbwMYfwaEr014yeux4mSlgiW5v8xQ8sti5IBpdkOS984rVjtsuIgYDbAnDZishHPxvAd/exec";

  try {
    await fetch(DRIVE_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: base64Image, timestamp: timestamp }),
    });
    return true;
  } catch (error) {
    console.error("Error al subir a Drive:", error);
    return false;
  }
};
