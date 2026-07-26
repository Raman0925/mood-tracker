const Config = {
  APP_ENV: process.env.NODE_ENV === 'production' ? 'prod' : 'development',
  API_URL: 'http://10.0.2.2:8080/',
};

export default Config;
