import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { environment } from './environments/environment';
import { Amplify } from 'aws-amplify';

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: environment.cognito.userPoolId,
      userPoolClientId: environment.cognito.clientId,
      loginWith: {
        oauth: {
          domain: environment.cognito.domain,
          scopes: ['openid', 'email'],
          redirectSignIn: [environment.cognito.redirectUri],
          redirectSignOut: [environment.cognito.postLogoutRedirectUri],
          responseType: 'code',
        },
      },
    },
  },
});

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
