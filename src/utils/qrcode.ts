import QRCode from 'qrcode';

export const generateUPIQR = async (amount: number, description: string): Promise<string> => {
  const upiId = import.meta.env.VITE_UPI_ID || 'merchant@paytm';
  const upiURL = `upi://pay?pa=${upiId}&am=${amount}&cu=INR&tn=${encodeURIComponent(description)}`;
  
  try {
    const qrCodeDataURL = await QRCode.toDataURL(upiURL, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    return qrCodeDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw error;
  }
};