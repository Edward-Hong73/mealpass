Set-Content -Path ".env" -Value "VITE_SUPABASE_URL=https://hfeynepoxvglurqnkniq.supabase.co`nVITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhmZXluZXBveHZnbHVycW5rbmlxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ5NDQ1NjgsImV4cCI6MjA5MDUyMDU2OH0.u8QUyg9DO5CdlENnqk5zwj37DyM2YLqq9yMfQ7wf4iU"

SUPABASE DB 프로젝트 : basketmate, 프로젝트 비번 : Ghdwodml1973

-데이터 무결성을 고려한 정규화된 스키마를 짜달라.
-API 비용이 많이 나오지 않도록 캐싱(Caching) 전략을 반드시 세울것.
-공식 로고를 제외한 모든 텍스트는 한글로 작성할 것.
-버튼 등의 크기를 키우기 위해, 다른 영역을 침범하지 않도록 할 것.
-디자인 수정을 요청한 페이지와 이 페이지와 연동되어 어쩔수 없이 수정을 요하는 페이지 외에 다른 페이지들은 별도의 요청이 있을때까지 절대 그 디자인과 기능을 그대로 유지할 것.
-디자인이나 기능 수정을 요구한 페이지 내에서도, 수정을 요구한 기능이나 디자인과, 상관없는 기능과 디자인들은 절대 건드리지 말고, 기존의 상태를 유지할 것.
-수정 후 배포시 url 주소는 영구 고정 주소로 완전히 지정할 것.
-https://mealpass.vercel.app/ 를 영구적인 배포 주소로 지정할 것. 어떤 수정이 가해지든 이 주소로 배포할 것.
-배포시에는 반드시 vercel CLI를 사용할 것. vercel CLI를 사용한 배포는 npx vercel --prod --name mealpass --yes 명령어를 사용할 것.
-윈도우 파워쉘(PowerShell)에서 && 명령어는 절대로 사용하지 말 것.

[밀패스 디자인 가이드라인]

브랜드 컬러: #F26822 (브랜드 오렌지)를 주요 버튼, 강조 텍스트, 아이콘에 사용합니다.
배경색: 페이지 전체 배경은 bg-gray-50, 카드는 bg-white를 사용합니다.
둥글기: 카드와 버튼에 rounded-2xl (1.5rem)을 적용하여 부드러운 느낌을 줍니다.
효과: 그라데이션을 배제하고, border-gray-100과 shadow-sm을 사용한 깔끔한 플랫 디자인을 유지합니다.
폰트: Inter 또는 기본 San-serif를 사용하며, 가독성을 최우선으로 합니다.