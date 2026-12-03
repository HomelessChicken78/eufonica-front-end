export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  cognito: {
    userPoolId: 'eu-south-1_rpMtC6rUt',
    domain: 'eu-south-1rpmtc6rut.auth.eu-south-1.amazoncognito.com',
    issuer: 'https://cognito-idp.eu-south-1.amazonaws.com/eu-south-1_rpMtC6rUt',
    clientId: '5muonm5hnms06at4d8s7m2ibkr',
    redirectUri: 'http://localhost:4200/auth/callback',
    postLogoutRedirectUri: 'http://localhost:4200',
  },
};
