/* 키를 이용권 서버에 보내고, 맞으면 잠깐 열리는 주소를 받아 내려받는다. */
'use strict';

const SERVER = 'https://auwiezgaqsbumepsuvhq.supabase.co/functions/v1/pass';
const $ = id => document.getElementById(id);
const WHY = {
  unknown: '없는 키입니다. 받은 메시지에서 그대로 복사해 넣어 주세요.',
  cancelled: '취소된 키입니다.',
  over: '기간이 끝난 키입니다. 연장하면 다시 받을 수 있습니다.',
  none: '아직 올려 둔 파일이 없습니다. 오픈채팅으로 알려 주세요.',
};
const say = (text, bad) => { $('say').textContent = text; $('say').className = bad ? 'bad' : ''; };

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  $('send').disabled = true;
  say('확인하는 중입니다.');
  try {
    const r = await (await fetch(SERVER, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ do: 'get', code: $('code').value }) })).json();
    if (r.ok) {
      say(`${r.version} 버전을 내려받습니다. 안 받아지면 받기를 다시 눌러 주세요.`);
      location.href = r.url;
    } else say(WHY[r.why] || '지금은 확인이 안 됩니다. 잠시 뒤에 다시 해 주세요.', true);
  } catch { say('서버에 연결이 안 됩니다. 인터넷을 확인해 주세요.', true); }
  $('send').disabled = false;
});
