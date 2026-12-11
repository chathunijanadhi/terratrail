import { AuthServiceError } from './authService';
import { readDemoEnvironment } from './demoEnvironment';
import { loginSchema, type LoginValues } from './schemas';

const publicDemo = { username: 'emilys', password: 'emilyspass' };

function localDemoAlias(): LoginValues | undefined {
  if (!__DEV__) {
    return undefined;
  }

  const form = loginSchema.safeParse(readDemoEnvironment());
  return form.success && form.data.username !== publicDemo.username ? form.data : undefined;
}

export function demoCredentials(): LoginValues {
  return localDemoAlias() ?? publicDemo;
}

export function credentialsForSignIn(values: LoginValues): LoginValues {
  const alias = localDemoAlias();
  if (alias?.username !== values.username) {
    return values;
  }
  if (values.password !== alias.password) {
    throw new AuthServiceError('invalid-credentials');
  }
  return publicDemo;
}
