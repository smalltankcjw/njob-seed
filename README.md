# 엔잡씨드 (njob-seed)

자본금 0원, 나만의 수익 씨앗을 심다.

Next.js App Router와 React로 만든 한국어 부업 탐색 사이트입니다. 찜 목록은 현재 브라우저의 localStorage에 저장됩니다. 도메인을 바꾸면 저장 목록은 자동으로 이전되지 않습니다.

## 로컬 실행
Node.js 24와 npm을 사용합니다.

```sh
npm ci
npm run dev
```

http://localhost:3000 에서 확인합니다. 운영 빌드는 npm run build 후 npm start로 실행합니다.

## Vercel
압축을 풀어 package.json이 저장소 최상단에 오도록 GitHub에 올립니다. Vercel의 Add New → Project에서 저장소를 가져오고 Next.js 기본 설정으로 Deploy를 선택합니다. 빌드 명령과 출력 폴더는 자동 설정을 유지합니다. 환경 변수는 필요 없습니다.

GitHub 없이 배포하려면 프로젝트 폴더에서 npx vercel을 실행해 미리보기를 확인하고 npx vercel --prod로 게시합니다.

## 콘텐츠 수정
기존 6개 항목은 app/jobs.js에 있습니다. 새 항목은 app/guides.js의 extraJobs와 guides 끝에 각각 추가하세요. guides는 전체 목록과 같은 순서로 분야, 준비물, 결과물, 의뢰 방법을 담습니다. 찜과 단계별 진행 기록을 유지하려면 순서를 보존하세요.
