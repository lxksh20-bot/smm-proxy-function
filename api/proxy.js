module.exports = async (req, res) => {
  const apiKey = process.env.WHALESMM_API_KEY;
  const priceMargin = 1.30; // 30% margin
  const apiUrl = 'https://whalesmm.com/api/v2';

  if (!apiKey) {
    res.status(500).json({ error: 'API key is not configured.' });
    return;
  }

  const postData = new URLSearchParams();
  postData.append('key', apiKey);
  postData.append('action', 'services');

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: postData,
    });

    if (!response.ok) {
      throw new Error(`API request failed with status ${response.status}`);
    }

    const services = await response.json();

    if (services.error) {
      res.status(400).json({ error: `API Error: ${services.error}` });
      return;
    }

    const processedServices = services.map((service) => {
      if (service.rate) {
        const originalRate = parseFloat(service.rate);
        const newRate = originalRate * priceMargin;
        return {
          ...service,
          rate: newRate.toFixed(4),
        };
      }
      return service;
    });

    res.status(200).json(processedServices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
