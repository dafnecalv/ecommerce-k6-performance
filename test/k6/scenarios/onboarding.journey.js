// Jornada de cadastro: novo usuário único → login → perfil.
import { group } from 'k6';
import { uniqueUser } from '../utils/data-generator.js';
import { register, login, me, usersMe } from '../services/auth.service.js';
import { thinkTime } from '../utils/think-time.js';
import { journeyDuration } from '../metrics/custom-metrics.js';

export function onboardingJourney() {
  const started = Date.now();
  let completed = false;
  group('cadastro', () => {
    const user = uniqueUser();
    if (!register(user).ok) return;
    thinkTime();

    const auth = login(user.email, user.password);
    if (!auth.ok) return;
    thinkTime();

    // Token reaproveitado do login
    me(auth.token, user.email);
    completed = usersMe(auth.token, user.email).ok;
  });
  journeyDuration.add(Date.now() - started, { journey: 'cadastro', completed: String(completed) });
}
