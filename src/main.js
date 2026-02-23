const { IgApiClient } = require("instagram-private-api");
const dotenv = require("dotenv");
const fs = require("fs");
const PImage = require("pureimage");
const { Writable } = require("stream");

dotenv.config();

const NEIS_API_KEY = process.env["NEIS_API_KEY"];
const ATPT_OFCDC_SC_CODE = process.env["ATPT_OFCDC_SC_CODE"]; // 교육청 코드
const SD_SCHUL_CODE = process.env["SD_SCHUL_CODE"]; // 학교 코드

// 환경 변수 확인 (디버깅용)
if (!NEIS_API_KEY || !ATPT_OFCDC_SC_CODE || !SD_SCHUL_CODE) {
  console.error("환경 변수가 제대로 로드되지 않았습니다!");
  console.log("NEIS_API_KEY:", NEIS_API_KEY ? "설정됨" : "없음");
  console.log("ATPT_OFCDC_SC_CODE:", ATPT_OFCDC_SC_CODE || "없음");
  console.log("SD_SCHUL_CODE:", SD_SCHUL_CODE || "없음");
  process.exit(1);
}

const writeImage = (title, content, date) => {
  return new Promise((resolve) => {
    const image = PImage.make(1080, 1080);

    const ctx = image.getContext("2d");

    ctx.fillStyle = "#1A1C1D";
    ctx.fillRect(0, 0, 1080, 1080);

    const font = PImage.registerFont("NotoSansKR-Regular.ttf", "Noto Sans KR");

    font.loadSync();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "48pt 'Noto Sans KR'";
    const drawText = (text, x, y) => {
      const lineHeight = 60;
      text.split("\n").forEach((t, i) => {
        ctx.fillText(t, x, y + lineHeight * i);
      });
    };
    drawText(title, 32, 120);
    drawText(content, 32, 240);
    drawText(date, 32, 1080 - 48);

    const buffers = [];
    const stream = new Writable();
    stream._write = (chunk, _, callback) => {
      buffers.push(chunk);
      callback();
    };
    stream.on("finish", () => {
      resolve(Buffer.concat(buffers));
    });

    PImage.encodeJPEGToStream(image, stream);
  });
};

const getDateString = () => {
  const date = new Date(Date.now() + 1000 * 60 * 60 * 2);
  const dateString = `${date.getFullYear()}.${(
    "00" +
    (date.getMonth() + 1)
  ).slice(-2)}.${("00" + date.getDate()).slice(-2)}`;
  return dateString;
};

const getDateStringForAPI = () => {
  const date = new Date(Date.now() + 1000 * 60 * 60 * 2);
  const dateString = `${date.getFullYear()}${(
    "00" +
    (date.getMonth() + 1)
  ).slice(-2)}${("00" + date.getDate()).slice(-2)}`;
  return dateString;
};

// 알레르기 정보 제거 (숫자, 쉼표, 점 제거)
const removeAllergyInfo = (text) => {
  return text.replace(/[0-9,.]/g, "").trim();
};

const intervalCallback = async () => {
  const dateString = getDateString();
  const dateStringForAPI = getDateStringForAPI();

  if (fs.existsSync("last.txt")) {
    const lastDate = fs.readFileSync("last.txt").toString();

    if (lastDate == dateString) return;
  }

  console.log("try fetch from NEIS API");
  
  try {
    // 나이스 API 호출
    const apiUrl = `https://open.neis.go.kr/hub/mealServiceDietInfo?KEY=${NEIS_API_KEY}&Type=json&ATPT_OFCDC_SC_CODE=${ATPT_OFCDC_SC_CODE}&SD_SCHUL_CODE=${SD_SCHUL_CODE}&MLSV_YMD=${dateStringForAPI}`;
    
    console.log("API 호출 URL (인증키 제외):", apiUrl.replace(NEIS_API_KEY, "***"));
    
    const raw = await fetch(apiUrl);
    const data = await raw.json();

    // API 에러 확인
    if (data.RESULT) {
      console.error("NEIS API Error:", data.RESULT.CODE, data.RESULT.MESSAGE);
      if (data.RESULT.CODE === "ERROR-290") {
        console.error("\n인증키 오류 해결 방법:");
        console.error("1. 나이스 교육정보 개방 포털(https://open.neis.go.kr/)에 로그인");
        console.error("2. 마이페이지 > 인증키 관리에서 인증키 확인");
        console.error("3. 인증키가 없다면 새로 발급받기");
        console.error("4. .env 파일의 NEIS_API_KEY 값을 올바른 인증키로 업데이트");
      }
      return;
    }

    // API 응답 확인
    if (!data.mealServiceDietInfo || data.mealServiceDietInfo.length < 2) {
      console.log(`No meal data found for ${dateString}`);
      // temp.json에서 백업 데이터 확인
      try {
        const tempData = JSON.parse(fs.readFileSync("temp.json").toString());
        const filteredArticles = tempData.filter(
          (article) => article.date == dateString
        );
        
        if (filteredArticles.length == 0) {
          console.log(`Lunch is undefined for ${dateString}`);
          return;
        }
        
        // temp.json 데이터로 처리
        const authors = ["조식", "중식", "석식"];
        const orderedArticles = filteredArticles.sort(
          (a, b) => authors.indexOf(a.author) - authors.indexOf(b.author)
        );
        const simplicatedArticles = orderedArticles.map((x) => {
          return {
            title: x.title,
            content: x.content,
            date: dateString,
          };
        });
        
        await uploadToInstagram(simplicatedArticles, dateString);
        return;
      } catch (err) {
        console.error("Error reading temp.json:", err);
        return;
      }
    }

    const rows = data.mealServiceDietInfo[1].row;
    
    if (!rows || rows.length === 0) {
      console.log(`No meal data found for ${dateString}`);
      return;
    }

    // 조식(1), 중식(2), 석식(3) 순서로 정렬
    const mealTypes = { "1": "조식", "2": "중식", "3": "석식" };
    const sortedRows = rows.sort((a, b) => {
      const aType = parseInt(a.MMEAL_SC_CODE) || 0;
      const bType = parseInt(b.MMEAL_SC_CODE) || 0;
      return aType - bType;
    });

    const simplicatedArticles = sortedRows.map((row) => {
      const mealType = mealTypes[row.MMEAL_SC_CODE] || "급식";
      const menuText = row.DDISH_NM.split("<br/>")
        .map(removeAllergyInfo)
        .filter((item) => item.length > 0)
        .join("\n");
      
      return {
        title: `${dateString} [${mealType}]`,
        content: menuText,
        date: dateString,
      };
    });

    await uploadToInstagram(simplicatedArticles, dateString);
  } catch (err) {
    console.error("Error fetching meal data:", err);
    fs.writeFileSync("last.txt", getDateString());
  }
};

const uploadToInstagram = async (simplicatedArticles, dateString) => {
  if (simplicatedArticles.length === 0) {
    console.log("No articles to upload");
    return;
  }

  console.log("uploading to Instagram");
  const ig = new IgApiClient();
  ig.state.generateDevice(process.env.ID);

  await ig.account.login(process.env.ID, process.env.PASSWORD);

  const items = await Promise.all(
    simplicatedArticles.map(async (x) => {
      return {
        file: await writeImage(x.title, x.content, x.date),
      };
    })
  );

  let publishResult;
  if (items.length == 1) {
    publishResult = await ig.publish.photo({
      file: items[0].file,
      caption: `급식(${dateString})`,
    });
  } else {
    publishResult = await ig.publish.album({
      items: items,
      caption: `급식(${dateString})`,
    });
  }

  console.log(publishResult);

  if (publishResult?.status == "ok") {
    fs.writeFileSync("last.txt", dateString);
    console.log("Successfully uploaded to Instagram");
  } else {
    console.error("Failed to upload to Instagram:", publishResult);
  }
};

const RUN_ONCE = process.env["RUN_ONCE"] === "true" || process.env["RUN_ONCE"] === "1";

console.log("started school-lunch", RUN_ONCE ? "(한 번 실행 모드)" : "(10분마다 반복)");

const run = async () => {
  await intervalCallback();
  if (RUN_ONCE) {
    console.log("한 번 실행 완료. 종료합니다.");
    process.exit(0);
  }
};

run();

if (!RUN_ONCE) {
  setInterval(intervalCallback, 1000 * 60 * 10);
}
