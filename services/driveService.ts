export const uploadToGoogleDrive = async (base64Image: string, timestamp: number): Promise<boolean> => {
  // Esta es la URL de tu script que me pasaste
  const DRIVE_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbzyYbVec92DZBOBVpF0gcXmHwBRHa1X2WOTvJ5rAZQqZl-AoxGAsFDooC47NGYsObrb/exec";

  try {
    // Usamos 'text/plain' y 'no-cors' para asegurar que la petición pase el filtro del navegador
    await fetch(DRIVE_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors', 
      headers: {
        'Content-Type': 'text/plain',
      },
      body: JSON.stringify({ 
        image: base64Image, 
        timestamp: timestamp 
      }),
    });
    
    // Con 'no-cors', siempre asumimos éxito porque el navegador no nos deja leer la respuesta por seguridad, 
    // pero la foto se envía igualmente.
    console.log("Petición de subida enviada.");
    return true;
  } catch (error) {
    console.error("Error al subir a Drive:", error);
    return false;
  }
};