// dk.js

// 건축HUB API 환경설정
const DK = {
    apiKey: "imXssiU8dEJ91x2cVSMl3TSW97VrK7cZpGXX5k9pEWgXyzuqmIAwpi9WTa29qcJek2OvrRClAXw0HrzKAlxIhg%3D%3D",
    baseUrl: "https://apis.data.go.kr/1613000/BldRgstHubService"
};

// 초기 이벤트
document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("btnSearch").addEventListener("click", searchBuilding);
});

// -------------------------------------------------------------
//  실제 건축HUB 기본개요 조회 API 호출
//  ※ API 이름: getBrTitleInfo
//  ※ 요청 샘플: 
//  https://apis.data.go.kr/1613000/BldRgstHubService/getBrTitleInfo?serviceKey=인증키&sigunguCd=11440&bjdongCd=10100&platGbCd=0&bun=0012&ji=0000&_type=json
// -------------------------------------------------------------
async function getBuildingSummary(params) {
    const { sigungu, bjdong, bun, ji } = params;

    // platGbCd = 0 : 대장종류(0-대장, 1-집합 등) → 일반 건축물 대장 기본개요는 0 사용
    const url =
        `${DK.baseUrl}/getBrTitleInfo` +
        `?serviceKey=${DK.apiKey}` +
        `&sigunguCd=${sigungu}` +
        `&bjdongCd=${bjdong}` +
        `&platGbCd=0` +
        `&bun=${bun}` +
        `&ji=${ji}` +
        `&_type=json`;

    console.log("API 요청 URL:", url);

    try {
        const response = await fetch(url);
        const json = await response.json();

        console.log("API 응답:", json);

        // 정상 응답 구조 체크
        const item = json?.response?.body?.items?.item;

        if (!item) {
            return {
                error: true,
                message: "건축물 정보를 찾을 수 없습니다."
            };
        }

        // API 필드를 앱 내부 공통 포맷으로 변환
        return {
            buildingName: item.bldNm || "(명칭 없음)",
            mainPurpose: item.mainPurpsCdNm || "(용도 정보 없음)",
            totalFloorArea: item.totArea,
            groundFloors: item.grndFlrCnt,
            basementFloors: item.ugrndFlrCnt,
            useApprovalDate: item.useAprDay,
            address: `${item.jurirno}` // 필요 시 상세 주소 조합 가능
        };

    } catch (err) {
        console.error("API 오류:", err);
        return {
            error: true,
            message: "API 요청 중 오류가 발생했습니다."
        };
    }
}

// -------------------------------------------------------------
//  검색 실행
// -------------------------------------------------------------
async function searchBuilding() {
    const sigungu = document.getElementById("sigungu").value.trim();
    const bjdong = document.getElementById("bjdong").value.trim();
    const bun = document.getElementById("bun").value.trim();
    const ji = document.getElementById("ji").value.trim();

    if (!sigungu || !bjdong || !bun || !ji) {
        alert("모든 항목을 입력하세요.");
        return;
    }

    const result = await getBuildingSummary({
        sigungu, bjdong, bun, ji
    });

    renderResult(result);
}

// -------------------------------------------------------------
//  결과 표시
// -------------------------------------------------------------
function renderResult(data) {
    const box = document.getElementById("result");

    if (data.error) {
        box.innerHTML = `<p style="color:red;">${data.message}</p>`;
        return;
    }

    box.innerHTML = `
        <div class="result-card">
            <h3>조회 결과</h3>
            <p><strong>건물명:</strong> ${data.buildingName}</p>
            <p><strong>주용도:</strong> ${data.mainPurpose}</p>
            <p><strong>연면적:</strong> ${data.totalFloorArea} ㎡</p>
            <p><strong>지상층수:</strong> ${data.groundFloors}</p>
            <p><strong>지하층수:</strong> ${data.basementFloors}</p>
            <p><strong>사용승인일:</strong> ${data.useApprovalDate}</p>
            <p><strong>주소:</strong> ${data.address}</p>
        </div>
    `;
}
