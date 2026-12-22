#!/usr/bin/env bash
# QuizPulse — QA Smoke Tests
# Verifica status codes de todos los endpoints + páginas

API="http://localhost:4000/api"
FRONT="http://localhost:3000"

# Login para obtener cookies
rm -f /tmp/qa-jar
curl -s -c /tmp/qa-jar -X POST $API/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@quizpulse.dev","password":"SuperSecret123"}' \
  -o /dev/null

PASS=0
FAIL=0
FAILED_LIST=()

check() {
  local name="$1"
  local expected="$2"
  local actual="$3"

  if [ "$expected" = "$actual" ]; then
    echo "✅  $name → $actual"
    PASS=$((PASS+1))
  else
    echo "❌  $name → esperado $expected, actual $actual"
    FAIL=$((FAIL+1))
    FAILED_LIST+=("$name (esperado $expected, actual $actual)")
  fi
}

echo "════════════════════════════════════════════════"
echo " BACKEND — Endpoints públicos"
echo "════════════════════════════════════════════════"

check "GET  /api/categories"                     "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/categories)"
check "GET  /api/categories/ciencia"             "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/categories/ciencia)"
check "GET  /api/quizzes"                        "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/quizzes)"
check "GET  /api/quizzes/es-modern-js"           "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/quizzes/es-modern-js)"
check "GET  /api/quizzes/es-modern-js/play"      "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/quizzes/es-modern-js/play)"
check "GET  /api/ranking"                        "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/ranking)"
check "GET  /api/ranking/category/tecnologia"    "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/ranking/category/tecnologia)"
check "GET  /api/users/testuser"                 "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/users/testuser)"
check "GET  /api/users/testuser/stats"           "200" "$(curl -s -o /dev/null -w '%{http_code}' $API/users/testuser/stats)"
check "GET  /api/categories/noexiste"            "404" "$(curl -s -o /dev/null -w '%{http_code}' $API/categories/noexiste)"
check "GET  /api/quizzes/noexiste"               "404" "$(curl -s -o /dev/null -w '%{http_code}' $API/quizzes/noexiste)"
check "GET  /api/users/noexiste"                 "404" "$(curl -s -o /dev/null -w '%{http_code}' $API/users/noexiste)"

echo
echo "════════════════════════════════════════════════"
echo " BACKEND — Endpoints protegidos (sin auth → 401)"
echo "════════════════════════════════════════════════"

check "GET  /api (root)"                         "401" "$(curl -s -o /dev/null -w '%{http_code}' $API)"
check "GET  /api/auth/me (no auth)"              "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/auth/me)"
check "GET  /api/users/me (no auth)"             "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/users/me)"
check "GET  /api/attempts/me (no auth)"          "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/attempts/me)"
check "GET  /api/me/stats (no auth)"             "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/me/stats)"
check "GET  /api/me/kpis (no auth)"              "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/me/kpis)"
check "GET  /api/ranking/me (no auth)"           "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/ranking/me)"
check "GET  /api/achievements (no auth)"         "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/achievements)"
check "GET  /api/admin/overview (no auth)"       "401" "$(curl -s -o /dev/null -w '%{http_code}' $API/admin/overview)"

echo
echo "════════════════════════════════════════════════"
echo " BACKEND — Autenticados (con JWT)"
echo "════════════════════════════════════════════════"

check "GET  /api/auth/me (auth)"                 "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/auth/me)"
check "GET  /api/users/me (auth)"                "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/users/me)"
check "GET  /api/users/me/sessions (auth)"       "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/users/me/sessions)"
check "GET  /api/me/stats (auth)"                "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/me/stats)"
check "GET  /api/me/kpis (auth)"                 "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/me/kpis)"
check "GET  /api/ranking/me (auth)"              "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/ranking/me)"
check "GET  /api/achievements (auth)"            "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/achievements)"
check "GET  /api/achievements/summary (auth)"    "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/achievements/summary)"
check "GET  /api/attempts/me (auth)"             "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/attempts/me)"

echo
echo "════════════════════════════════════════════════"
echo " BACKEND — Admin (testuser es ADMIN)"
echo "════════════════════════════════════════════════"

check "GET  /api/admin/overview (ADMIN)"         "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/overview)"
check "GET  /api/admin/users (ADMIN)"            "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/users)"
check "GET  /api/admin/analytics/overview"       "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/analytics/overview)"
check "GET  /api/admin/analytics/categories"     "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/analytics/categories)"
check "GET  /api/admin/analytics/retention"      "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/analytics/retention)"
check "GET  /api/admin/analytics/critical-questions" "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/admin/analytics/critical-questions)"
check "GET  /api/questions (ADMIN)"              "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/questions)"
check "GET  /api/questions/JS-Q-001 (ADMIN)"     "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/questions/JS-Q-001)"
check "GET  /api/quizzes/test-quiz-2025/questions" "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $API/quizzes/test-quiz-2025/questions)"

echo
echo "════════════════════════════════════════════════"
echo " FRONTEND — Páginas públicas"
echo "════════════════════════════════════════════════"

check "GET  /"                                   "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/)"
check "GET  /login"                              "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/login)"
check "GET  /registro"                           "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/registro)"
check "GET  /categorias"                         "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/categorias)"
check "GET  /quizzes"                            "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/quizzes)"
check "GET  /quizzes/es-modern-js"               "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/quizzes/es-modern-js)"
check "GET  /ranking"                            "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/ranking)"
check "GET  /perfil/testuser"                    "200" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/perfil/testuser)"

echo
echo "════════════════════════════════════════════════"
echo " FRONTEND — Páginas con auth"
echo "════════════════════════════════════════════════"

check "GET  /perfil (auth)"                      "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/perfil)"
check "GET  /logros (auth)"                      "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/logros)"
check "GET  /configuracion (auth)"               "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/configuracion)"

echo
echo "════════════════════════════════════════════════"
echo " FRONTEND — Páginas admin"
echo "════════════════════════════════════════════════"

check "GET  /admin (auth)"                       "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin)"
check "GET  /admin/quizzes (auth)"               "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin/quizzes)"
check "GET  /admin/preguntas (auth)"             "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin/preguntas)"
check "GET  /admin/usuarios (auth)"              "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin/usuarios)"
check "GET  /admin/estadisticas (auth)"          "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin/estadisticas)"
check "GET  /admin/quizzes/test-quiz-2025/preguntas (auth)" "200" "$(curl -s -b /tmp/qa-jar -o /dev/null -w '%{http_code}' $FRONT/admin/quizzes/test-quiz-2025/preguntas)"

echo
echo "════════════════════════════════════════════════"
echo " FRONTEND — 404 custom"
echo "════════════════════════════════════════════════"

check "GET  /ruta-que-no-existe"                 "404" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/ruta-que-no-existe)"
check "GET  /perfil/noexiste"                    "404" "$(curl -s -o /dev/null -w '%{http_code}' $FRONT/perfil/noexiste)"

echo
echo "════════════════════════════════════════════════"
echo " RESUMEN"
echo "════════════════════════════════════════════════"
echo "PASS: $PASS | FAIL: $FAIL"

if [ $FAIL -gt 0 ]; then
  echo
  echo "Fallos:"
  for f in "${FAILED_LIST[@]}"; do
    echo "  ❌ $f"
  done
fi
