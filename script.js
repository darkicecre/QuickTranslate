import Hashids from "https://esm.sh/hashids";
import sha256 from "https://esm.sh/crypto-js/sha256";
import Hex from "https://esm.sh/crypto-js/enc-hex";
const kmg_salt =
  "GH%)uOp_pZNAWbkoB88)-Fs43pgnL_193gC;AH:lozQgLk=TiNPmZcw9Vt}LgLNu";
const kmg_hashids = new Hashids(kmg_salt, 8);

String.prototype.encodeUnicode = function () {
  var result = "";
  for (var i = 0; i < this.length; i++) {
    // Assumption: all characters are < 0xffff
    result += "\\u" + ("000" + this[i].charCodeAt(0).toString(16)).substr(-4);
  }
  return result;
};
String.prototype.decodeUnicode = function () {
  var x = /\\u([\d\w]{4})/gi;
  var res = this.replace(x, function (match, grp) {
    return String.fromCharCode(parseInt(grp, 16));
  });
  return res;
};
var a = document.getElementById("compare_text_1");
a.value = "So sanh text dau tien";
var b = document.getElementById("compare_text_2");
b.value = "So sanh text dau thu hai";
compareText();
var a = document.getElementById("encode_simple");
a.value = "사고이력";
encodeSimple();
var a = document.getElementById("encode_multi");
a.value = "모델명,사고이력";
encodeMulti();
var a = document.getElementById("decode_simple");
a.value = "\\uc0c1\\ud488\\ud654\\u0020\\ub300\\uc0c1\\uad00\\ub9ac";
decodeSimple();
var a = document.getElementById("decode_multi");
a.value =
  "\\uc0c1\\ud488\\ud654\\u0020\\ub300\\uc0c1\\uad00\\ub9ac,\\uad8c\\uc218\\uacbd";
decodeMulti();
var a = document.getElementById("timestamp_convert");
a.value = "1704329564";
timestampConvertSimple();
var a = document.getElementById("date_convert");
a.value = "2024-01-04 07:52:44";
dateConvertSimple();
var a = document.getElementById("decrypt_simple");
a.value =
  "S2FJN2JKZy91NEE3NzU2K1NaZTZmMFJlMmY0a3pGNDJ1UWoxRmtRU2M0Tk5ReWdDWFZLNmFjeU1FbW50d1kyVnhGVUtUVW9weklaZXZtVlZRQS9EWUFSSHVVd2pFRFVwajJDUkIwck80WGVicTA4SGxWMjNHb1NzQTBUZXlRaGZFaGNjdHVtNERNeGwvWnFaM3h5c2h5bERkeklaTlFkeWtaMXNORHhKbVl0NG8vZU5PUFVjWG8vYldnMDMzN2Yw";
decryptSimple();

var a = document.getElementById("groupware_string");
a.value =
  "b02b48f8297895c4edb4c82b70ee1b04d5620ff9a35e993d5dbe1302b849e204a9570ead85ec3235e5191049cfefddaf";
decodeGroupwareString();

var a = document.getElementById("kmg_enc");
a.value = "843";
encodeKMG();
var a = document.getElementById("kmg_dec");
a.value = "J5JMyW4l";
decodeKMG();
var a = document.getElementById("sql_log_to");
var date = new Date();
a.value = date.toISOString().split("T")[0].replaceAll("-", "");
date.setDate(date.getDate() - 1);
var a = document.getElementById("sql_log_from");
a.value = date.toISOString().split("T")[0].replaceAll("-", "");

var a = document.getElementById("backup_table");
a.value = "crm_purchase_product";
var a = document.getElementById("backup_date");
a.value = date.toISOString().split("T")[0].replaceAll("-", "");

var calc0713 = document.getElementById("calc-0713");
calc0713.value = `18000	Hieu	Hieu,Rin
100000	Hieu	Hieu, Rin
90000	Vuong	Vee , Vuong
18000	Vee	Vuong, Vee
210000	Rin	Rin, Hieu, Vee, Min, Hung,Vuong
140000	Rin	Rin, Vee, Hieu, Vuong
150000	Rin	Rin, Vee, Hieu, Vuong
147000	Rin	Rin, Vee, Hieu, Vuong
102000	Rin	Rin, Vee, Hieu, Vuong
80000	Hieu	Hieu, Min, Hung, Vee
40000	Hieu	Rin, Hieu, Vee, Min, Hung,Vuong
40000	Hieu	Rin, Vee, Min, Vuong,Vuong
60000	Hieu	Hieu, Hung, Vee`;
calcMoney();

function modifyInputData() {
  var a = document.getElementById("calc-0713");
  var b =
    `[['` + a.value.replaceAll("	", `','`).replaceAll("\n", `'],['`) + `']]`;
  const data = JSON.parse(b.replace(/'/g, '"'));
  const result = data.map(([amount, payer, members]) => [
    Number(amount),
    payer,
    members
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  ]);
  return result;
}
// format [A,money,B] means A need pay to B
function generateTransaction(arr) {
  let trans = [];
  for (let i = 0; i < arr.length; i++) {
    console.log(arr[i], "arrI");

    const members = arr[i][2];
    const moneyNeedPay = arr[i][0] / members.length;
    for (let j = 0; j < members.length; j++) {
      if (members[j] != arr[i][1]) {
        trans.push([members[j], moneyNeedPay, arr[i][1]]);
      }
    }
    console.log(JSON.stringify(trans), "trans", i);
  }

  return trans;
}
function clearMoreTransaction(data) {
  const result = Array.from(
    data
      .reduce((map, [from, amount, to]) => {
        const key = `${from}|${to}`;

        if (!map.has(key)) {
          map.set(key, [from, amount, to]);
        } else {
          map.get(key)[1] += amount;
        }

        return map;
      }, new Map())
      .values(),
  );
  return result;
}
function mergeDebt(data) {
  const map = new Map();

  for (const [from, amount, to] of data) {
    const key = `${from}|${to}`;

    if (!map.has(key)) {
      map.set(key, [from, amount, to]);
    } else {
      map.get(key)[1] += amount;
    }
  }

  const result = [];
  const visited = new Set();

  for (const [from, amount, to] of map.values()) {
    const key = `${from}|${to}`;
    const reverseKey = `${to}|${from}`;

    if (visited.has(key)) continue;

    const reverse = map.get(reverseKey);

    if (!reverse) {
      result.push([from, amount, to]);
    } else {
      const reverseAmount = reverse[1];

      if (amount > reverseAmount) {
        result.push([from, amount - reverseAmount, to]);
      } else if (reverseAmount > amount) {
        result.push([to, reverseAmount - amount, from]);
      }
    }

    visited.add(key);
    visited.add(reverseKey);
  }

  return result;
}
function simplifyTransactions(transactions) {
  const balance = new Map();

  for (const [from, amount, to] of transactions) {
    balance.set(from, (balance.get(from) || 0) - amount);
    balance.set(to, (balance.get(to) || 0) + amount);
  }

  const debtors = [];
  const creditors = [];

  const EPS = 1e-6;

  for (const [name, value] of balance) {
    if (value > EPS) {
      creditors.push({ name, amount: value });
    } else if (value < -EPS) {
      debtors.push({ name, amount: -value });
    }
  }

  const result = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const pay = Math.min(debtor.amount, creditor.amount);

    result.push([debtor.name, Math.round(pay), creditor.name]);

    debtor.amount -= pay;
    creditor.amount -= pay;

    if (debtor.amount < EPS) i++;
    if (creditor.amount < EPS) j++;
  }

  return result;
}
function calcMoney() {
  const arr = modifyInputData();
  const f = generateTransaction(arr);
  const g = clearMoreTransaction(f);
  const t2 = mergeDebt(g);
  const t = simplifyTransactions(t2);
  var s = "";
  for (let i = 0; i < t.length; i++) {
    s = s + t[i][0] + " chuyển tới " + t[i][2] + ": " + t[i][1] + "\n";
  }
  var a = document.getElementById("calc-0713-2");
  a.value = s;
  console.log(s);
}
window.calcMoney = calcMoney;

sql_log_change_domain();
backup_change_domain();

function sql_log_change_domain() {
  var a = document.getElementById("sql_log_domain").value;
  var b = document.getElementById("sql_log_account");
  if (a == "kgm") {
    b.innerHTML = '<option value="vsweb">vsweb</option>';
  } else if (a == "kolon") {
    b.innerHTML =
      '<option value="duy.nguyennhat">duy</option><option value="canhnguyen">canh</option><option value="thinh.lequoc">Q.Thinh</option>';
  }
  sql_log_change();
}
window.sql_log_change_domain = sql_log_change_domain;
function backup_change_domain() {
  var a = document.getElementById("backup_domain").value;
  var b = document.getElementById("backup_account");
  if (a == "kgm") {
    b.innerHTML = '<option value="vsweb">vsweb</option>';
  } else if (a == "kolon") {
    b.innerHTML =
      '<option value="duy.nguyennhat">duy</option><option value="canhnguyen">canh</option><option value="thinh.lequoc">Q.Thinh</option>';
  }
  backup_change();
}
window.backup_change_domain = backup_change_domain;
function backup_change() {
  var a = document.getElementById("backup_domain").value;
  var c = document.getElementById("backup_account").value;
  var f = document.getElementById("backup_table").value;
  var t = document.getElementById("backup_date").value;
  var r = document.getElementById("backup_res");
  var s = [];
  if (a == "kgm") {
    s.push("ssh -oHostKeyAlgorithms=+ssh-rsa vsweb@150.1.54.179");
    s.push("sftp -oHostKeyAlgorithms=+ssh-rsa vsweb@150.1.54.179");
    s.push("su -");
    s.push(
      "rsync -av --progress /home/DUMP/" +
        t +
        "_22/kgmcpokg_mobilitycom/DATA/" +
        f +
        ".sql /home/vsweb/a57.txt",
    );
    s.push("get a57.txt");
  } else if (a == "kolon") {
    s.push("ssh " + c + "@admin.702pickplus.co.kr");
    s.push("sftp " + c + "@admin.702pickplus.co.kr");
    s.push("sudo su -");
    s.push(
      "rsync -av --progress /home/DUMP/" +
        t +
        "_22/kgmcpokg_mobilitycom/DATA/" +
        f +
        ".sql /home/vsweb/a57.txt",
    );
    s.push("get a57.txt");
  }
  var rr = "";
  for (var i = 0; i < s.length; i++) {
    rr =
      rr +
      '<div style="display:flex; margin-bottom:5px;" id="backup_res_' +
      i +
      '"><button style="margin-right:10px;" onclick="backup_res_btn(' +
      i +
      ')"><i class="fa-solid fa-copy" style="color: #3f50b5;"></i> </button><div id="backup_res_text_' +
      i +
      '">' +
      s[i] +
      "</div></div>";
  }
  r.innerHTML = rr;
}
window.backup_change = backup_change;
function sql_log_change() {
  var a = document.getElementById("sql_log_domain").value;
  var c = document.getElementById("sql_log_account").value;
  var f = document.getElementById("sql_log_from").value;
  var t = document.getElementById("sql_log_to").value;
  var r = document.getElementById("sql_log_res");
  var s = [];
  if (a == "kgm") {
    s.push("ssh -oHostKeyAlgorithms=+ssh-rsa vsweb@150.1.54.179");
    s.push("sftp -oHostKeyAlgorithms=+ssh-rsa vsweb@150.1.54.179");
    s.push("su -");
    s.push("cd /home/HanbiroMailcore/GWDATA/kgmcpo.kg-mobility.com/queue/");
    s.push("rsync -av --progress sync.que zsync.log.23");
    s.push(
      "/usr/local/bin/php /home/HanbiroMailcore/sync/queutil.php zsync.log.23 -from " +
        f +
        " -to " +
        t +
        " > a56.txt",
    );
    s.push("mv a56.txt /home/vsweb");
    s.push("get a56.txt");
  } else if (a == "kolon") {
    s.push("ssh " + c + "@admin.702pickplus.co.kr");
    s.push("sftp " + c + "@admin.702pickplus.co.kr");
    s.push(
      "sudo su - && cd /home/HanbiroMailcore/GWDATA/admin.702pickplus.co.kr/queue/ && rsync -av --progress sync.que zsync.log.23",
    );
    s.push(
      "/usr/local/bin/php /home/HanbiroMailcore/sync/queutil.php zsync.log.23 -from " +
        f +
        " -to " +
        t +
        " > a56.txt",
    );
    s.push("mv a56.txt /home/" + c);
    s.push("get a56.txt");
  }
  var rr = "";
  for (var i = 0; i < s.length; i++) {
    rr =
      rr +
      '<div style="display:flex; margin-bottom:5px;" id="sql_log_res_' +
      i +
      '"><button style="margin-right:10px;" onclick="sql_log_res_btn(' +
      i +
      ')"><i class="fa-solid fa-copy" style="color: #3f50b5;"></i> </button><div id="sql_log_res_text_' +
      i +
      '">' +
      s[i] +
      "</div></div>";
  }
  r.innerHTML = rr;
}
window.sql_log_change = sql_log_change;
function sql_log_res_btn(i) {
  var a = document.getElementById("sql_log_res_text_" + i).innerText;
  console.log(a);
  navigator.clipboard.writeText(a);
}
function copyclipboardid(id) {
  console.log(id);

  var a = document.getElementById(id).innerText;
  console.log(a);
  navigator.clipboard.writeText(a);
}
window.sql_log_res_btn = sql_log_res_btn;
window.copyclipboardid = copyclipboardid;
function backup_res_btn(i) {
  var a = document.getElementById("backup_res_text_" + i).innerText;
  navigator.clipboard.writeText(a);
}
window.backup_res_btn = backup_res_btn;
function compareText() {
  var a = document.getElementById("compare_text_1").value;
  var b = document.getElementById("compare_text_2").value;
  var r_a = document.getElementById("result_compare_text_1");
  var r_b = document.getElementById("result_compare_text_2");
  var r_c = document.getElementById("result_compare_text_3");
  var len = Math.min(a.length, b.length);
  let redArray = [];
  var resA = "";
  var resB = "";
  var count = 0;
  for (var i = 0; i < len; i++) {
    if (a[i] != b[i]) {
      resA = resA + '<span class="c-red">' + a[i] + "</span>";
      resB = resB + '<span class="c-red">' + b[i] + "</span>";
    } else {
      resA = resA + '<span class="c-green">' + a[i] + "</span>";
      resB = resB + '<span class="c-green">' + b[i] + "</span>";
      count++;
    }
  }
  if (a.length > b.length) {
    for (var i = len; i < a.length; i++) {
      resA = resA + '<span class="c-red">' + a[i] + "</span>";
    }
  }
  if (b.length > a.length) {
    for (var i = len; i < b.length; i++) {
      resB = resB + '<span class="c-red">' + b[i] + "</span>";
    }
  }
  r_c.innerText =
    Math.round((count * 100) / Math.max(a.length, b.length)) + " %";
  r_a.innerHTML = resA;
  r_b.innerHTML = resB;
}
const NaN1 = `
              <div class="col-12">
                <h3>(SQL)Tìm xe có ở hompage, tuy nhiên không có ở mng</h3>
                <div class="row">
                  <div style="display: flex; margin-bottom: 5px">
                    <button
                      style="margin-right: 10px"
                      onclick="copyclipboardid('khp111')"
                    >
                      <i class="fa-solid fa-copy" style="color: #3f50b5"></i>
                    </button>
                    <div id="khp111">
                      select s.product_id, c.is_del,c.car_vis,c.product_status
                      from homepage.stock s left join v_s.crm_product c on
                      s.product_id = c.id where s.state <> '03' and s.is_del=0
                      and s.car_vis='Y' and !(c.is_del = 0 and c.car_vis='Y' and
                      c.product_status not in (500,700));
                    </div>
                  </div>
                </div>
              </div>`;
const NaN2 = `
              <div class="col-12">
                <h3>(SQL)Tìm xe có ở mng, tuy nhiên không có ở homepage</h3>
                <div class="row">
                  <div style="display: flex; margin-bottom: 5px">
                    <button
                      style="margin-right: 10px"
                      onclick="copyclipboardid('khp112')"
                    >
                      <i class="fa-solid fa-copy" style="color: #3f50b5"></i>
                    </button>
                    <div id="khp112">
                      select c.id, s.state,s.is_del,s.car_vis
                      from homepage.stock s
                      left join v_s.crm_product c on s.product_id = c.id
                      where !(s.state <> '03' and s.is_del=0 and s.car_vis='Y') and (c.is_del = 0 and c.car_vis='Y' and c.product_status not in (500,700));
                    </div>
                  </div>
                </div>
              </div>`;
const NaN3 = `
              <div class="col-12">
                <h3>(JS)So sánh 2 mảng thiếu/dư/trùng phần tử nào đó</h3>
                <div class="row">
                  <div style="display: flex; margin-bottom: 5px">
                    <button
                      style="margin-right: 10px"
                      onclick="copyclipboardid('khp113')"
                    >
                      <i class="fa-solid fa-copy" style="color: #3f50b5"></i>
                    </button>
                    <div id="khp113">
                      var a = [178999, 178719, 178629]; var b = [174377, 175089, 175089];  console.log(a.length, b.length);  var bb = []; for (let i = 0; i < a.length; i++) {   if (!b.includes(a[i])) {     bb.push(a[i]);   } } if (bb.length) {   console.log("Mảng b thiếu: ", bb.join("  ")); } console.log("---"); var aa = []; for (let i = 0; i < b.length; i++) {   if (!a.includes(b[i])) {     aa.push(b[i]);   } } if (aa.length) {   console.log("Mảng a thiếu: ", aa.join("  ")); }  var as = []; for (let i = 0; i < a.length - 1; i++) {   for (let j = i + 1; j < a.length; j++) {     if (a[i] == a[j]) {       as.push(a[i]);     }   } } console.log("---"); var bs = []; for (let i = 0; i < b.length - 1; i++) {   for (let j = i + 1; j < b.length; j++) {     if (b[i] == b[j]) {       bs.push(b[i]);     }   } } if (as.length) {   console.log("Mảng a trùng: ", as.join("  ")); } if (bs.length) {   console.log("Mảng b trùng: ", bs.join("  ")); } 
                    </div>
                  </div>
                </div>
              </div>`;
window.compareText = compareText;
function encodeSimple() {
  var a = document.getElementById("encode_simple").value;
  var b = document.getElementById("a1_result");
  b.innerText = a.encodeUnicode();
}
window.encodeSimple = encodeSimple;
async function decryptSimple() {
  // var a = document.getElementById("decrypt_simple").value;
  // const response = await fetch(
  //   "http://211.234.116.228:7013/api/dev/bidding?key=S2FJN2JKZy91NEE3NzU2K1NaZTZmMFJlMmY0a3pGNDJ1UWoxRmtRU2M0Tk5ReWdDWFZLNmFjeU1FbW50d1kyVnhGVUtUVW9weklaZXZtVlZRQS9EWUFSSHVVd2pFRFVwajJDUkIwck80WGVicTA4SGxWMjNHb1NzQTBUZXlRaGZFaGNjdHVtNERNeGwvWnFaM3h5c2h5bERkeklaTlFkeWtaMXNORHhKbVl0NG8vZU5PUFVjWG8vYldnMDMzN2Yw"
  // );
  // const myJson = await response.json();
  // var b = document.getElementById("d1_result");
  // b.innerHTML = JSON.stringify(myJson).replaceAll(',"', ',<br/>"');
  // console.log(myJson);
}
window.decryptSimple = decryptSimple;
function adecryptSimple() {
  var a = document.getElementById("decrypt_simple").value;
  var b = "http://211.234.116.228:7013/api/dev/bidding?key=" + a;

  navigator.clipboard.writeText(b);
}
window.adecryptSimple = adecryptSimple;
function encodeMulti() {
  var a = document.getElementById("encode_multi").value;
  var b = a.split(",");
  var r = "";
  for (var i = 0; i < b.length; i++) {
    b[i] = b[i].encodeUnicode();
    // r = r + b[i] + ","
    r = r + "<span>" + b[i] + "</span><br>";
  }

  var c = document.getElementById("a2_result");
  c.innerHTML = r;
}
window.encodeMulti = encodeMulti;
function decodeSimple() {
  var a = document.getElementById("decode_simple").value;
  var b = document.getElementById("b1_result");
  b.innerText = a.decodeUnicode();
}
window.decodeSimple = decodeSimple;
function decodeMulti() {
  var a = document.getElementById("decode_multi").value;
  var b = a.split(",");
  var r = "";
  for (var i = 0; i < b.length; i++) {
    b[i] = b[i].decodeUnicode();
    // r = r + b[i] + ","
    r = r + "<span>" + b[i] + "</span><br>";
  }

  var c = document.getElementById("b2_result");
  c.innerHTML = r;
}
window.decodeMulti = decodeMulti;
function timestampConvertSimple() {
  var a = document.getElementById("timestamp_convert").value;
  var b = document.getElementById("timestamp_result");
  var date = new Date(parseInt(a) * 1000);
  var month = date.getMonth() + 1;
  var day = date.getDate();
  var hours = date.getHours();
  var mins = date.getMinutes();
  var sec = date.getSeconds();
  if (day < 10) {
    day = "0" + day;
  }
  if (month < 10) {
    month = `0${month}`;
  }
  if (hours < 10) {
    hours = `0${hours}`;
  }
  if (mins < 10) {
    mins = `0${mins}`;
  }
  if (sec < 10) {
    sec = `0${sec}`;
  }
  b.innerText =
    date.getFullYear() +
    "-" +
    month +
    "-" +
    day +
    " " +
    hours +
    ":" +
    mins +
    ":" +
    sec;
}
window.timestampConvertSimple = timestampConvertSimple;
function encodeKMG() {
  var a = document.getElementById("kmg_enc").value;
  var r = kmg_hashids.encode(a);
  var c = document.getElementById("kmg_enc_r");
  c.innerHTML = r;
}
window.encodeKMG = encodeKMG;
function decodeKMG() {
  var a = document.getElementById("kmg_dec").value;
  var r = kmg_hashids.decode(a);
  var c = document.getElementById("kmg_dec_r");
  c.innerHTML = r;
}

function inputPass() {
  var p = document.getElementById("pass").value;
  console.log(p);
  const hash = sha256(p).toString(Hex);
  console.log(hash);
  if (
    hash == "07e30a8ed5460fee4041170872daa5fccc8fa4f0cbc2cc31e43bdd20361e1ff9"
  ) {
    var a1 = document.getElementById("NaN1");
    a1.style.visibility = "visible";
    a1.innerHTML = NaN1;
    var a2 = document.getElementById("NaN2");
    a2.style.visibility = "visible";
    a2.innerHTML = NaN2;
    var a3 = document.getElementById("NaN3");
    a3.style.visibility = "visible";
    a3.innerHTML = NaN3;
  } else {
    var a1 = document.getElementById("NaN1");
    a1.style.visibility = "hidden";
    var a2 = document.getElementById("NaN2");
    a2.style.visibility = "hidden";
    a1.innerHTML = "";
    a2.innerHTML = "";
    var a3 = document.getElementById("NaN3");
    a3.style.visibility = "hidden";
    a3.innerHTML = "";
  }
}
setInterval(() => {
  inputPass;
}, 4000);
window.decodeKMG = decodeKMG;
window.inputPass = inputPass;

function decodeGroupwareString() {
  var a = document.getElementById("groupware_string").value;
  var b = document.getElementById("groupware_result");
  fetch("https://hanbirosoft.hanbiro.net/ngw2/netclover/decode/" + a)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    })
    .then((data) => {
      if (data && data.data) {
        b.innerText = data.data;
      }
    })
    .catch((error) => {
      console.error("There was a problem with the fetch operation:", error);
    });
}
window.decodeGroupwareString = decodeGroupwareString;
function dateConvertSimple() {
  var a = document.getElementById("date_convert").value;
  var b = document.getElementById("date_result");
  var date = new Date(a);
  var unixTimestamp = Math.floor(date.getTime() / 1000);
  b.innerText = unixTimestamp;
}
window.dateConvertSimple = dateConvertSimple;
