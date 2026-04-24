const axios = require('axios');

/**
 * WHATSAPP NOTIFICATION SERVICE
 * Sends automated alerts to the Admin/Employee group via WhatsApp API
 */
const sendWhatsAppAlert = async (message) => {
    const url = `https://graph.facebook.com/v17.0/${process.env.WHATSAPP_PHONE_ID}/messages`;
    
    const data = {
        messaging_product: "whatsapp",
        to: "ADMIN_GROUP_ID", // This should be configured in .env or dynamic
        type: "text",
        text: { body: message }
    };

    try {
        const response = await axios.post(url, data, {
            headers: {
                'Authorization': `Bearer ${process.env.WHATSAPP_API_KEY}`,
                'Content-Type': 'application/json'
            }
        });
        console.log('✅ WhatsApp Alert Sent:', response.data);
        return response.data;
    } catch (err) {
        console.error('❌ WhatsApp API Error:', err.response ? err.response.data : err.message);
        return null;
    }
};

module.exports = { sendWhatsAppAlert };
