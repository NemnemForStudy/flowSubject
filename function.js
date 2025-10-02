const addBtn = document.getElementById('addBtn');
const input = document.getElementById('customInput');
const boxContainer = document.getElementById('boxContainer');
const counter = document.getElementById('boxCounter');

// 박스 생성 + 삭제 + 카운터 업데이트
function createBox(ext) {
    const box = document.createElement('span');
    box.dataset.ext = ext;
    box.style.display = 'inline-block';
    box.style.padding = '3px 6px';
    box.style.margin = '3px';
    box.style.backgroundColor = '#eee';
    box.style.borderRadius = '4px';
    box.style.cursor = 'default';
    box.style.fontSize = '14px';
    box.style.verticalAlign = 'middle';
    box.textContent = ext + ' ';

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'X';
    removeBtn.style.marginLeft = '4px';
    removeBtn.style.padding = '0 4px';
    removeBtn.style.fontSize = '12px';
    removeBtn.style.cursor = 'pointer';

    removeBtn.addEventListener('click', async () => {
        try {
            await fetch('/delete-extension', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ extension: ext })
            });
        } catch(err) {
            console.error("DB 삭제 오류:", err);
        }
        boxContainer.removeChild(box);

        const relatedCheckbox = Array.from(fixedCheckBoxes)
                                    .find(cd => cd.value === ext);

        if(relatedCheckbox) relatedCheckbox.checked = false;
        updateCounter();
    });

    box.appendChild(removeBtn);
    boxContainer.appendChild(box);
    updateCounter();
}

// 박스 개수 업데이트
function updateCounter() {
    const count = Array.from(boxContainer.children)
                    .filter(child => child.tagName === 'SPAN')
                    .length;
    counter.textContent = `${count}/200`;
}

// 커스텀 확장자 추가
async function addBox() {
    const inputValue = input.value.trim();
    if (!inputValue) { alert("확장자를 입력해주세요"); return; }
    if (inputValue.length > 20) { alert("확장자의 최대 길이는 20자리입니다."); return; }

    const currentCount = Array.from(boxContainer.children)
                            .filter(child => child.tagName === 'SPAN')
                            .length;
    
    if(currentCount >= 200) {
        alert("최대 200개까지만 추가 할 수 있습니다.");
        return;
    }

    if(Array.from(boxContainer.children).some(b => b.dataset.ext === inputValue)) {
        alert("이미 추가된 확장자입니다.");
        return;
    }
    try {
        const res = await fetch('/save-extension', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ extension: inputValue })
        });
        const data = await res.json();
        if(!data.success){ alert("저장에 실패했습니다."); return; }
    } catch(err) {
        console.error(err);
        return;
    }

    createBox(inputValue);
    input.value = '';
}

addBtn.addEventListener('click', addBox);
input.addEventListener('keydown', (e) => {
    if(e.key === 'Enter') addBox();
});

// 고정 체크박스 DB 연동
// 이미 추가가 되어 있으면 추가 안되게
// 최대 200개만 추가 되게
const fixedCheckBoxes = document.querySelectorAll('.css input[type="checkbox"]');
fixedCheckBoxes.forEach(box => {
    box.addEventListener('change', async (e) => {
        const value = e.target.value;
        const url = e.target.checked ? '/save-extension' : '/delete-extension';
        
        if(boxContainer.children.length >= 200) {
            alert("200개까지만 추가할 수 있습니다.");
            e.target.checked = false;
            return;
        }
        // 이미 추가가 되어 있으면 체크 안되게
        if(e.target.checked && Array.from(boxContainer.children).some(b => b.dataset.ext === value)) {
            alert("이미 추가된 확장자입니다.");
            e.target.checked = false;
            return;
        }
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ extension: value })
            });
            const data = await res.json();
            console.log(data.message);
        } catch(err) {
            console.error("서버 오류: ", err);
        }
        if(e.target.checked) {
            if(!Array.from(boxContainer.children).some(b => b.dataset.ext === value)) {
                createBox(value);
            }
        } else {
            const targetBox = Array.from(boxContainer.children)
                                .find(b => b.dataset.ext === value);
            if(targetBox) {
                boxContainer.removeChild(targetBox);
                updateCounter(); // 체크/체크해제 후 개수 업데이트
            }
        }
       
    });
});

// 페이지 로드 시 DB에서 불러와 초기화
window.addEventListener('DOMContentLoaded', async () => {
    try {
        const res = await fetch('/get-extensions');
        const data = await res.json();
        if(data.success){
            const saveExtensions = data.extensions;

            // 체크박스 체크
            fixedCheckBoxes.forEach(box => {
               if(saveExtensions.includes(box.value)) box.checked = true;
            });

            // 커스텀 박스 생성
            saveExtensions.forEach(ext => createBox(ext));
        }
    } catch(err) {
        console.error("저장된 확장자 불러오기 실패", err);
    }
});