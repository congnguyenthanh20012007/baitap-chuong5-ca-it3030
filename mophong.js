// ===== 1. DÂY NỐI: mỗi dây là một đường đi SVG (M = bắt đầu, H = ngang, V = dọc) =====
const DAY = {
  pcOut:"M121,411 H145", pcAdd4:"M128,411 V92 H190", bon:"M170,170 H190",
  add4Out:"M244,133 H325 V97 H784", pcBr:"M128,411 V230 H361 V133 H653",
  brOut:"M740,171 H784", muxPC:"M812,131 H828 V42 H76 V411 H90",
  lenh:"M239,467 H255", rs1:"M255,467 V402 H421", rs2:"M255,467 V434 H421",
  rd:"M255,467 V494 H421", opcode:"M255,467 V288 H380", immIn:"M255,467 V619 H455",
  funct:"M400,619 V700 H590 V627 H606", rd1:"M548,424 H639", rd2:"M548,487 H593",
  rd2Mem:"M557,487 V566 H756", muxB:"M617,508 H639", immOut:"M515,619 H574 V535 H593",
  immBr:"M574,535 V209 H653", aluRa:"M727,482 H756", aluWB:"M737,482 V611 H877 V532 H893",
  memRa:"M864,482 H893", ghiVe:"M919,509 H932 V730 H384 V537 H421",
  zero:"M727,449 H740 V245 H751", andRa:"M789,232 H798 V180",
  // các dây điều khiển
  cBranch:"M441,248 H720 V222 H751", cMemRead:"M443,267 H945 V626 H808 V598",
  cMemtoReg:"M444,287 H906 V470", cALUOp:"M445,305 H565 V715 H637 V672",
  cMemWrite:"M441,323 H809 V438", cALUSrc:"M437,343 H605 V473",
  cRegWrite:"M427,363 H483 V379", cALU:"M668,627 H682 V511"
};

// ===== 2. DỮ LIỆU CỦA 4 LỆNH =====
// dk = [Branch, MemRead, MemtoReg, ALUOp, MemWrite, ALUSrc, RegWrite]
const LENH = [
 {ten:"lw x6, -4(x9)", pc:"0x00401000", ma:"0xFFC4A303", pc4:"0x00401004",
  dk:["0","1","1","00","0","1","1"], rs1:"9", rs2:"28", rd:"6",
  rd1:"0x10012004", rd2:"(x28: không dùng)", imm:"-4", b:"-4", alu:"0x10012000", zero:"0",
  aluctl:"0010", br:"0x00400FFC", next:"0x00401004", mwd:"(không ghi)", mrd:"12", wb:"12",
  ex:"ALU cộng địa chỉ: 0x10012004 + (-4) = 0x10012000.",
  mem:"Đọc bộ nhớ tại 0x10012000, được 12.", ghi:"Ghi 12 vào thanh ghi x6."},
 {ten:"sw x6, 8(x9)", pc:"0x00401004", ma:"0x0064A423", pc4:"0x00401008",
  dk:["0","0","X","00","1","1","0"], rs1:"9", rs2:"6", rd:"8",
  rd1:"0x10012004", rd2:"12", imm:"8", b:"8", alu:"0x1001200C", zero:"0",
  aluctl:"0010", br:"0x0040100C", next:"0x00401008", mwd:"12", mrd:"(không đọc)", wb:"X",
  ex:"ALU cộng địa chỉ: 0x10012004 + 8 = 0x1001200C.",
  mem:"Ghi giá trị 12 (x6) vào ô nhớ 0x1001200C.", ghi:"Không ghi thanh ghi (RegWrite = 0)."},
 {ten:"or x4, x5, x6", pc:"0x00401008", ma:"0x0062E233", pc4:"0x0040100C",
  dk:["0","0","0","10","0","0","1"], rs1:"5", rs2:"6", rd:"4",
  rd1:"6", rd2:"12", imm:"X", b:"12", alu:"14", zero:"0",
  aluctl:"0001", br:"X", next:"0x0040100C", mwd:"12 (không ghi)", mrd:"(không đọc)", wb:"14",
  ex:"ALU thực hiện OR: 0110 OR 1100 = 1110 (6 OR 12 = 14).",
  mem:"Không truy cập bộ nhớ dữ liệu.", ghi:"Ghi 14 vào thanh ghi x4."},
 {ten:"beq x4, x4, L1", pc:"0x0040100C", ma:"0xFE420AE3", pc4:"0x00401010",
  dk:["1","0","X","01","0","0","0"], rs1:"4", rs2:"4", rd:"21",
  rd1:"14", rd2:"14", imm:"-12", b:"14", alu:"0", zero:"1",
  aluctl:"0110", br:"0x00401000", next:"0x00401000", mwd:"14 (không ghi)", mrd:"(không đọc)", wb:"X",
  ex:"ALU trừ: 14 - 14 = 0 nên Zero = 1. Bộ cộng nhánh tính 0x0040100C + (-12) = 0x00401000.",
  mem:"Không truy cập bộ nhớ dữ liệu.", ghi:"Không ghi thanh ghi (RegWrite = 0)."}
];

const TEN_BUOC = ["1. Nạp lệnh (IF)","2. Giải mã, đọc thanh ghi (ID)","3. Thực thi (EX)",
                  "4. Truy cập bộ nhớ (MEM)","5. Ghi kết quả (WB)","6. Cập nhật PC"];

// Danh sách dây sáng ở từng bước, tùy theo loại lệnh
function dayCuaBuoc(i, b){
  const lw = i===0, sw = i===1, or = i===2, beq = i===3;
  if(b===0) return ["pcOut","lenh","pcAdd4","bon"];
  if(b===1) return ["opcode","rs1", ...(lw?[]:["rs2"]), ...(lw||or?["rd"]:[]), ...(or?[]:["immIn"]),
                    "cBranch","cMemRead","cMemtoReg","cALUOp","cMemWrite","cALUSrc","cRegWrite"];
  if(b===2) return ["rd1", ...(lw||sw?["immOut"]:["rd2"]), "muxB","funct","cALU",
                    ...(beq?["immBr","pcBr","brOut","zero"]:[])];
  if(b===3) return lw?["aluRa","memRa"] : sw?["aluRa","rd2Mem"] : [];
  if(b===4) return lw?["memRa","ghiVe"] : or?["aluWB","ghiVe"] : [];
  return beq?["brOut","andRa","muxPC"] : ["add4Out","muxPC"];
}

// ===== 3. VẼ SƠ ĐỒ =====
const svg = document.getElementById("sodo");
function tao(the, thuocTinh, chu, cha=svg){
  const e = document.createElementNS("http://www.w3.org/2000/svg", the);
  for(const k in thuocTinh) e.setAttribute(k, thuocTinh[k]);
  if(chu!==undefined) e.textContent = chu;
  cha.appendChild(e);
  return e;
}
const dayEl = {};
for(const id in DAY)
  dayEl[id] = tao("path",{d:DAY[id], class:"day"+(id[0]==="c"?" dieukhien":"")});

const khoi = (d,c="khoi") => tao("path",{d, class:c});
const hop  = (x,y,w,h,r=0) => tao("rect",{x,y,width:w,height:h,rx:r,class:"khoi"});
const bauduc = (cx,cy,rx,ry,c) => tao("ellipse",{cx,cy,rx,ry,class:c});
hop(90,362,31,98); hop(145,392,94,135); hop(421,379,127,181); hop(756,438,108,160);
hop(784,85,28,98,14); hop(593,473,24,75,12); hop(893,470,26,75,13);
khoi("M190,70 L244,97 V169 L190,196 V142 L204,133 L190,124 Z");
khoi("M653,108 L740,140 V202 L653,235 V180 L668,171 L653,162 Z");
khoi("M639,408 L727,449 V500 L639,531 V479 L654,469 L639,459 Z");
khoi("M751,215 H771 A18,18 0 0 1 771,250 H751 Z","khoiDK");
bauduc(412,295,32,90,"khoiDK"); bauduc(485,619,30,45,"khoi"); bauduc(637,627,31,45,"khoiDK");

[[96,415,"PC"],[150,408,"Read"],[150,423,"address"],[165,486,"Instruction"],[165,501,"memory"],
 [196,462,"[31-0]"],[206,137,"Add"],[158,174,"4"],[672,175,"Add"],[708,168,"Sum"],
 [386,299,"Control"],[426,399,"Read reg 1"],[426,438,"Read reg 2"],[426,498,"Write reg"],
 [426,535,"Write data"],[498,420,"Data 1"],[498,484,"Data 2"],[468,555,"Registers"],
 [659,474,"ALU"],[694,453,"Zero"],[761,486,"Address"],[808,470,"Read data"],[761,570,"Write data"],
 [815,590,"Data mem"],[470,616,"Imm"],[471,632,"Gen"],[622,624,"ALU"],[617,640,"control"],
 [794,101,"0"],[794,175,"1"],[601,491,"0"],[601,539,"1"],[901,486,"1"],[901,536,"0"],
 [452,244,"Branch"],[452,263,"MemRead"],[452,283,"MemtoReg"],[452,301,"ALUOp"],
 [452,319,"MemWrite"],[452,339,"ALUSrc"],[452,359,"RegWrite"],
 [258,397,"[19-15]"],[258,429,"[24-20]"],[258,489,"[11-7]"],[258,283,"[6-0]"],
 [405,695,"[30,14-12]"]
].forEach(([x,y,t]) => tao("text",{x,y},t));

const lopNhan = tao("g",{});   // lớp chứa nhãn giá trị
const lopCham = tao("g",{});   // lớp chứa chấm chuyển động

function nhan(x,y,chu){
  const g = tao("g",{class:"nhan"},undefined,lopNhan);
  const w = chu.length*7.3 + 8;
  tao("rect",{x:x-w/2, y:y-12, width:w, height:17, rx:4},undefined,g);
  tao("text",{x, y:y+1, "text-anchor":"middle"},chu,g);
}

// Hiện các giá trị tính đến bước hiện tại
function veNhan(L, i, b){
  lopNhan.innerHTML = "";
  nhan(105,478,"PC="+L.pc); nhan(190,545,L.ma); nhan(325,86,"PC+4="+L.pc4);
  if(b>=1){
    nhan(350,398,L.rs1); nhan(350,430,L.rs2); nhan(350,490,L.rd);
    L.dk.forEach((v,k) => nhan(535, 244+k*19, v));
  }
  if(b>=2){
    nhan(593,418,L.rd1); nhan(575,468, i===0?"X":L.rd2); nhan(535,600,"imm="+L.imm);
    nhan(625,566-18,"B="+L.b); nhan(730,400,"ALU="+L.alu); nhan(765,430,"Zero="+L.zero);
    nhan(705,600-50,L.aluctl);
    if(i===3) nhan(760,128,L.br);
  }
  if(b>=3){
    if(i<2) nhan(740,515,"Addr="+L.alu);
    if(i===1) nhan(690,563,"WD="+L.mwd);
    if(i===0) nhan(875,455,"RD=12");
  }
  if(b>=4 && (i===0||i===2)) nhan(660,727,"Ghi x"+L.rd+" = "+L.wb);
  if(b>=5) nhan(450,38,"PC mới = "+L.next);
}

// ===== 4. CHUYỂN ĐỘNG: cho chấm tròn chạy dọc theo các dây đang sáng =====
let lenhSo = 0, buoc = 0, tuChay = false, batDau = performance.now();
let cham = [];

function veBuoc(){
  const L = LENH[lenhSo];
  Object.values(dayEl).forEach(e => e.classList.remove("sang"));
  lopCham.innerHTML = "";
  cham = dayCuaBuoc(lenhSo,buoc).map(id => {
    dayEl[id].classList.add("sang");
    return {day:dayEl[id], c:tao("circle",{r:6,class:"cham"},undefined,lopCham)};
  });
  batDau = performance.now();
  veNhan(L, lenhSo, buoc);

  const moTa = [
    `PC = ${L.pc} đưa vào Instruction memory, lấy ra lệnh ${L.ma}. Đồng thời tính PC + 4 = ${L.pc4}.`,
    `Control đọc opcode và phát tín hiệu điều khiển. Đọc thanh ghi rs1 = x${L.rs1}`+
      (lenhSo===0?".":`, rs2 = x${L.rs2}.`)+(lenhSo===2?"":` Imm Gen tạo hằng số ${L.imm}.`),
    L.ex, L.mem, L.ghi,
    lenhSo===3 ? `Branch AND Zero = 1 nên Mux chọn đường 1: PC = ${L.next} (quay lại L1).`
               : `Branch AND Zero = 0 nên Mux chọn đường 0: PC = PC + 4 = ${L.next}.`
  ];
  document.getElementById("giaiThich").innerHTML =
    `<b>${L.ten} — ${TEN_BUOC[buoc]}</b><br>${moTa[buoc]}`;
}

function chuyenDong(t){
  const giay = 2 / document.getElementById("tocDo").value;   // thời gian 1 lượt chạy
  const troi = (t - batDau) / 1000;
  cham.forEach(({day,c}) => {
    const p = day.getPointAtLength(day.getTotalLength() * ((Math.max(troi,0) % giay) / giay));
    c.setAttribute("cx",p.x); c.setAttribute("cy",p.y);
  });
  if(tuChay && troi > giay*1.5) buocSau();
  requestAnimationFrame(chuyenDong);
}

// ===== 5. NÚT BẤM =====
function buocSau(){
  if(buoc < 5) buoc++;
  else { buoc = 0; chonLenh((lenhSo+1)%4); return; }
  veBuoc();
}
function chonLenh(i){
  lenhSo = i; buoc = 0;
  document.querySelectorAll("#chonLenh button").forEach((n,k) => n.classList.toggle("on",k===i));
  const L = LENH[i];
  const hang = [["PC",L.pc],["Mã lệnh",L.ma],["PC + 4",L.pc4],["Read register 1","x"+L.rs1],
    ["Read register 2","x"+L.rs2],["Trường rd [11-7]",L.rd],["Read data 1",L.rd1],["Read data 2",L.rd2],
    ["Imm Gen",L.imm],["Ngõ vào B của ALU",L.b],["ALU result",L.alu],["Zero",L.zero],
    ["Địa chỉ nhánh (PC + imm)",L.br],["Write data (bộ nhớ)",L.mwd],["Read data (bộ nhớ)",L.mrd],
    ["Write data (thanh ghi)",L.wb],["PC tiếp theo",L.next]];
  document.getElementById("bangGiaTri").innerHTML =
    "<tr><th>Vị trí trên sơ đồ</th><th>Giá trị</th></tr>" +
    hang.map(h => `<tr><td>${h[0]}</td><td>${h[1]}</td></tr>`).join("");
  veBuoc();
}

LENH.forEach((L,i) => {
  const n = document.createElement("button");
  n.textContent = L.ten;
  n.onclick = () => chonLenh(i);
  document.getElementById("chonLenh").appendChild(n);
});
document.getElementById("toi").onclick = buocSau;
document.getElementById("lui").onclick = () => { if(buoc>0){ buoc--; veBuoc(); } };
document.getElementById("chay").onclick = e => {
  tuChay = !tuChay; batDau = performance.now();
  e.target.textContent = tuChay ? "⏸ Tạm dừng" : "▶ Tự chạy";
};
chonLenh(0);
requestAnimationFrame(chuyenDong);
