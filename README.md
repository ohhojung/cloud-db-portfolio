# 클라우드 데이터베이스 - 자기소개 웹앱 포트폴리오

한양대학교 ERICA (학번: 2024000755, 이름: 오호종)

## 아키텍처
- Static Hosting: Amazon S3 (비공개 버킷) + Amazon CloudFront (OAC)
- Serverless API & DB: AWS AppSync (GraphQL) + Amazon DynamoDB

## 이미지 및 PDF 배포

저장소 루트에서 AWS CLI와 SAM CLI를 사용한다. 기존 CloudFront 배포의 비공개 S3 원본을 사용하며, 아래 BUCKET을 해당 버킷 이름으로 바꾼다.

1. `sam deploy --guided --region us-east-1`로 템플릿을 배포한다. 스택 이름 예시는 portfolio-assets이며 IAM 역할 생성을 허용한다. 출력 EdgeVersionArn은 숫자 버전으로 끝난다.
2. 파일과 경로를 등록한다.

```powershell
aws s3 cp assets/resume.pdf s3://BUCKET/assets/resume.pdf --content-type application/pdf
aws s3 cp assets/sql-performance.png s3://BUCKET/assets/sql-performance.png --content-type image/png
aws dynamodb put-item --region us-east-1 --table-name PortfolioPublicAssetRoutes --item file://edge-resume.json
aws dynamodb put-item --region us-east-1 --table-name PortfolioPublicAssetRoutes --item file://edge-chart.json
```

3. 기존 CloudFront 배포에서 캐시 동작 `/media/*`를 추가한다. 기존 S3 원본과 OAC, HTTPS 리디렉션, GET/HEAD를 사용한다. Origin request 이벤트에 출력된 EdgeVersionArn을 Lambda@Edge 함수로 연결한다. 최초 검증에는 CachingDisabled 캐시 정책을 사용한다. 다른 동작보다 해당 경로가 먼저 일치하도록 한다.
4. 배포 상태가 Deployed가 되면 배포 도메인의 `/media/resume.pdf`와 `/media/sql-performance.png`에서 실제 파일을 확인한다. 이후 `aws s3 cp index.html s3://BUCKET/index.html --content-type "text/html; charset=utf-8"`로 화면을 게시한다. 기존 페이지가 캐시되어 있다면 CloudFront에서 / 및 /index.html을 무효화한다.
