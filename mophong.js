const programData = [
  {
    asm: "lw x6, -4(x9)",
    pc: "0x00401000",
    pc4: "0x00401004",
    hex: "0xFFC4A303",
    target: "0x00400FFC",
    nextPc: "0x00401004 (PC + 4)",
    bits: [
      { label: "imm[11:0] [31:20]", val: "111111111100 (-4)" },
      { label: "rs1 [19:15]", val: "01001 (x9)" },
      { label: "funct3 [14:12]", val: "010 (LW)" },
      { label: "rd [11:7]", val: "00110 (x6)" },
      { label: "opcode [6:0]", val: "0000011 (0x03)" }
    ],
    ctrl: {
      Branch: "0",
      MemRead: "1",
      MemtoReg: "1",
      ALUOp: "00",
      MemWrite: "0",
      ALUSrc: "1",
      RegWrite: "1",
      ALUCtrl: "0010 (ADD)"
    },
    wires: {
      rsInfo: "rs1=x9(9), rd=x6(6)",
      rd1: "0x10012004",
      rd2: "X (Không dùng)",
      imm: "-4 (0xFFFFFFFC)",
      alu: "0x10012000",
      zero: "0",
      mem: "12 (0x0000000C)",
      wb: "12 → x6"
    },
    wireTable: [
      ["Địa chỉ lệnh hiện tại (PC)", "<code>0x00401000</code>"],
      ["Mã lệnh Instruction [31-0]", "<code>0xFFC4A303</code>"],
      ["Read register 1 / Write register", "<code>rs1 = x9 (01001)</code> | <code>rd = x6 (00110)</code>"],
      ["Read data 1 (Giá trị thanh ghi x9)", "<code>0x10012004</code>"],
      ["Imm Gen (Mở rộng dấu 32-bit)", "<code>0xFFFFFFFC</code> (-4)"],
      ["ALU result (Địa chỉ bộ nhớ hiệu dụng)", "<code>0x10012004 + (-4) = 0x10012000</code>"],
      ["Data memory Read data", "<code>12</code> (<code>0x0000000C</code>)"],
      ["Write data vào thanh ghi x6", "<code>12</code> (<code>0x0000000C</code>)"],
      ["Địa chỉ lệnh kế tiếp (Next PC)", "<code>0x00401004</code> (vì <code>PCSrc = 0</code>)"]
    ],
    regMemState: [
      { name: "PC", init: "0x00401000", curr: "0x00401004", note: "Tăng tuần tự PC + 4", changed: true },
      { name: "x4", init: "Chưa gán", curr: "Chưa gán", note: "Không đổi", changed: false },
      { name: "x5", init: "6 (0x00000006)", curr: "6 (0x00000006)", note: "Không đổi", changed: false },
      { name: "x6", init: "Chưa gán", curr: "12 (0x0000000C)", note: "Nạp từ ô nhớ [0x10012000]", changed: true },
      { name: "x9", init: "0x10012004", curr: "0x10012004", note: "Thanh ghi địa chỉ cơ sở", changed: false },
      { name: "Mem[0x10012000]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Đọc dữ liệu (MemRead = 1)", changed: false },
      { name: "Mem[0x1001200C]", init: "Chưa gán", curr: "Chưa gán", note: "Chưa truy cập", changed: false }
    ],
    stages: [
      {
        text: "<b>Giai đoạn 1 — IF (Nạp lệnh):</b> PC = <code>0x00401000</code> truy xuất Instruction Memory lấy mã lệnh <code>0xFFC4A303</code>; bộ cộng tính <code>PC + 4 = 0x00401004</code>.",
        wires: ["w-pc-imem", "w-pc-add4", "w-4-add4", "w-add4-mux"],
        blocks: ["blk-pc", "blk-imem", "blk-add4"]
      },
      {
        text: "<b>Giai đoạn 2 — ID (Giải mã & Đọc thanh ghi):</b> Control phát tín hiệu <code>MemRead=1, MemtoReg=1, ALUSrc=1, RegWrite=1</code>. Đọc <code>x9 = 0x10012004</code> và Imm Gen xuất <code>-4</code>.",
        wires: ["w-imem-out", "w-inst-ctrl", "w-inst-rs1", "w-inst-rd", "w-inst-imm", "w-branch", "w-memread", "w-memtoreg", "w-aluop", "w-memwrite", "w-alusrc", "w-regwrite"],
        blocks: ["blk-ctrl", "blk-reg", "blk-imm"]
      },
      {
        text: "<b>Giai đoạn 3 — EX (Tính địa chỉ bộ nhớ):</b> Mux <code>ALUSrc=1</code> chọn hằng số <code>-4</code>. ALU cộng: <code>0x10012004 + (-4) = 0x10012000</code>.",
        wires: ["w-rd1-alu", "w-imm-mux", "w-mux-alu", "w-inst-aluctrl", "w-aluctrl-out"],
        blocks: ["blk-mux-alu", "blk-aluctrl", "blk-alu"]
      },
      {
        text: "<b>Giai đoạn 4 — MEM (Đọc bộ nhớ dữ liệu):</b> Tín hiệu <code>MemRead=1</code> cho phép Data Memory đọc word tại <code>0x10012000</code>, thu được giá trị <code>12</code>.",
        wires: ["w-alu-dmem", "w-dmem-wb"],
        blocks: ["blk-dmem"]
      },
      {
        text: "<b>Giai đoạn 5 — WB (Ghi ngược thanh ghi):</b> Mux <code>MemtoReg=1</code> chọn dữ liệu từ RAM (<code>12</code>) và <code>RegWrite=1</code> ghi vào <code>x6</code>. PC cập nhật thành <code>0x00401004</code>.",
        wires: ["w-wb-reg", "w-pc-next"],
        blocks: ["blk-mux-wb", "blk-reg", "blk-mux-pc"]
      }
    ]
  },
  {
    asm: "sw x6, 8(x9)",
    pc: "0x00401004",
    pc4: "0x00401008",
    hex: "0x0064A423",
    target: "0x0040100C",
    nextPc: "0x00401008 (PC + 4)",
    bits: [
      { label: "imm[11:5] [31:25]", val: "0000000" },
      { label: "rs2 [24:20]", val: "00110 (x6)" },
      { label: "rs1 [19:15]", val: "01001 (x9)" },
      { label: "funct3 [14:12]", val: "010 (SW)" },
      { label: "imm[4:0] [11:7]", val: "01000 (+8)" },
      { label: "opcode [6:0]", val: "0100011 (0x23)" }
    ],
    ctrl: {
      Branch: "0",
      MemRead: "0",
      MemtoReg: "X",
      ALUOp: "00",
      MemWrite: "1",
      ALUSrc: "1",
      RegWrite: "0",
      ALUCtrl: "0010 (ADD)"
    },
    wires: {
      rsInfo: "rs1=x9(9), rs2=x6(6)",
      rd1: "0x10012004",
      rd2: "12 (0x0000000C)",
      imm: "+8 (0x00000008)",
      alu: "0x1001200C",
      zero: "0",
      mem: "Không đọc (MemRead=0)",
      wb: "Không ghi (RegWrite=0)"
    },
    wireTable: [
      ["Địa chỉ lệnh hiện tại (PC)", "<code>0x00401004</code>"],
      ["Mã lệnh Instruction [31-0]", "<code>0x0064A423</code>"],
      ["Read register 1 / Read register 2", "<code>rs1 = x9 (01001)</code> | <code>rs2 = x6 (00110)</code>"],
      ["Read data 1 / Read data 2", "<code>RD1 = 0x10012004</code> | <code>RD2 = 12</code>"],
      ["Imm Gen (Mở rộng dấu 32-bit)", "<code>0x00000008</code> (+8)"],
      ["ALU result (Địa chỉ ghi bộ nhớ)", "<code>0x10012004 + 8 = 0x1001200C</code>"],
      ["Data memory Write data", "<code>12</code> ghi vào ô nhớ <code>[0x1001200C]</code>"],
      ["Write data vào Registers", "Không ghi (<code>RegWrite = 0</code>, <code>MemtoReg = X</code>)"],
      ["Địa chỉ lệnh kế tiếp (Next PC)", "<code>0x00401008</code> (vì <code>PCSrc = 0</code>)"]
    ],
    regMemState: [
      { name: "PC", init: "0x00401004", curr: "0x00401008", note: "Tăng tuần tự PC + 4", changed: true },
      { name: "x4", init: "Chưa gán", curr: "Chưa gán", note: "Không đổi", changed: false },
      { name: "x5", init: "6 (0x00000006)", curr: "6 (0x00000006)", note: "Không đổi", changed: false },
      { name: "x6", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Đọc ra Read data 2", changed: false },
      { name: "x9", init: "0x10012004", curr: "0x10012004", note: "Thanh ghi địa chỉ cơ sở", changed: false },
      { name: "Mem[0x10012000]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không đổi", changed: false },
      { name: "Mem[0x1001200C]", init: "Chưa gán", curr: "12 (0x0000000C)", note: "Ghi giá trị x6 vào RAM (MemWrite = 1)", changed: true }
    ],
    stages: [
      {
        text: "<b>Giai đoạn 1 — IF (Nạp lệnh):</b> PC = <code>0x00401004</code> đọc mã lệnh <code>0x0064A423</code>; bộ cộng tính <code>PC + 4 = 0x00401008</code>.",
        wires: ["w-pc-imem", "w-pc-add4", "w-4-add4", "w-add4-mux"],
        blocks: ["blk-pc", "blk-imem", "blk-add4"]
      },
      {
        text: "<b>Giai đoạn 2 — ID (Giải mã & Đọc 2 thanh ghi):</b> Control phát <code>MemWrite=1, ALUSrc=1, RegWrite=0</code>. Đọc <code>x9 = 0x10012004</code> và <code>x6 = 12</code>; Imm Gen xuất <code>+8</code>.",
        wires: ["w-imem-out", "w-inst-ctrl", "w-inst-rs1", "w-inst-rs2", "w-inst-imm", "w-branch", "w-memread", "w-memtoreg", "w-aluop", "w-memwrite", "w-alusrc", "w-regwrite"],
        blocks: ["blk-ctrl", "blk-reg", "blk-imm"]
      },
      {
        text: "<b>Giai đoạn 3 — EX (Tính địa chỉ đích trong RAM):</b> Mux <code>ALUSrc=1</code> chọn <code>+8</code>. ALU cộng: <code>0x10012004 + 8 = 0x1001200C</code>.",
        wires: ["w-rd1-alu", "w-imm-mux", "w-mux-alu", "w-inst-aluctrl", "w-aluctrl-out"],
        blocks: ["blk-mux-alu", "blk-aluctrl", "blk-alu"]
      },
      {
        text: "<b>Giai đoạn 4 — MEM (Ghi dữ liệu vào RAM):</b> Tín hiệu <code>MemWrite=1</code> ghi giá trị Read data 2 (<code>x6 = 12</code>) vào Data Memory tại địa chỉ <code>0x1001200C</code>.",
        wires: ["w-alu-dmem", "w-rd2-dmem"],
        blocks: ["blk-dmem"]
      },
      {
        text: "<b>Giai đoạn 5 — WB (Hoàn tất chu kỳ):</b> Lệnh <code>sw</code> không ghi thanh ghi (<code>RegWrite=0</code>). PC cập nhật thành <code>0x00401008</code>.",
        wires: ["w-pc-next"],
        blocks: ["blk-mux-pc"]
      }
    ]
  },
  {
    asm: "or x4, x5, x6",
    pc: "0x00401008",
    pc4: "0x0040100C",
    hex: "0x0062E233",
    target: "0x00401014",
    nextPc: "0x0040100C (PC + 4)",
    bits: [
      { label: "funct7 [31:25]", val: "0000000" },
      { label: "rs2 [24:20]", val: "00110 (x6)" },
      { label: "rs1 [19:15]", val: "00101 (x5)" },
      { label: "funct3 [14:12]", val: "110 (OR)" },
      { label: "rd [11:7]", val: "00100 (x4)" },
      { label: "opcode [6:0]", val: "0110011 (0x33)" }
    ],
    ctrl: {
      Branch: "0",
      MemRead: "0",
      MemtoReg: "0",
      ALUOp: "10",
      MemWrite: "0",
      ALUSrc: "0",
      RegWrite: "1",
      ALUCtrl: "0001 (OR)"
    },
    wires: {
      rsInfo: "rs1=x5(5), rs2=x6(6), rd=x4(4)",
      rd1: "6 (0110₂)",
      rd2: "12 (1100₂)",
      imm: "X (Không dùng)",
      alu: "14 (0x0000000E)",
      zero: "0",
      mem: "Bỏ qua RAM",
      wb: "14 → x4"
    },
    wireTable: [
      ["Địa chỉ lệnh hiện tại (PC)", "<code>0x00401008</code>"],
      ["Mã lệnh Instruction [31-0]", "<code>0x0062E233</code>"],
      ["Read reg 1 / Read reg 2 / Write reg", "<code>rs1=x5(5)</code>, <code>rs2=x6(6)</code>, <code>rd=x4(4)</code>"],
      ["Read data 1 / Read data 2", "<code>RD1 = 6 (0110₂)</code> | <code>RD2 = 12 (1100₂)</code>"],
      ["ALU control", "<code>0001</code> (Phép logic OR)"],
      ["ALU result", "<code>6 OR 12 = 14</code> (<code>1110₂ = 0x0000000E</code>)"],
      ["Data memory", "Không truy cập (<code>MemRead=0, MemWrite=0</code>)"],
      ["Write data vào thanh ghi x4", "<code>14</code> (<code>0x0000000E</code>) qua Mux <code>MemtoReg=0</code>"],
      ["Địa chỉ lệnh kế tiếp (Next PC)", "<code>0x0040100C</code> (vì <code>PCSrc = 0</code>)"]
    ],
    regMemState: [
      { name: "PC", init: "0x00401008", curr: "0x0040100C", note: "Tăng tuần tự PC + 4", changed: true },
      { name: "x4", init: "Chưa gán", curr: "14 (0x0000000E)", note: "Ghi kết quả 6 OR 12 = 14 (RegWrite = 1)", changed: true },
      { name: "x5", init: "6 (0x00000006)", curr: "6 (0x00000006)", note: "Toán hạng 1 (0110₂)", changed: false },
      { name: "x6", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Toán hạng 2 (1100₂)", changed: false },
      { name: "x9", init: "0x10012004", curr: "0x10012004", note: "Không đổi", changed: false },
      { name: "Mem[0x10012000]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không truy cập", changed: false },
      { name: "Mem[0x1001200C]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không truy cập", changed: false }
    ],
    stages: [
      {
        text: "<b>Giai đoạn 1 — IF (Nạp lệnh):</b> PC = <code>0x00401008</code> đọc mã lệnh <code>0x0062E233</code>; bộ cộng tính <code>PC + 4 = 0x0040100C</code>.",
        wires: ["w-pc-imem", "w-pc-add4", "w-4-add4", "w-add4-mux"],
        blocks: ["blk-pc", "blk-imem", "blk-add4"]
      },
      {
        text: "<b>Giai đoạn 2 — ID (Giải mã & Đọc x5, x6):</b> Control phát <code>ALUOp=10, ALUSrc=0, MemtoReg=0, RegWrite=1</code>. Đọc <code>x5 = 6</code> và <code>x6 = 12</code>.",
        wires: ["w-imem-out", "w-inst-ctrl", "w-inst-rs1", "w-inst-rs2", "w-inst-rd", "w-branch", "w-memread", "w-memtoreg", "w-aluop", "w-memwrite", "w-alusrc", "w-regwrite"],
        blocks: ["blk-ctrl", "blk-reg"]
      },
      {
        text: "<b>Giai đoạn 3 — EX (Thực thi phép OR):</b> Mux <code>ALUSrc=0</code> chọn Read data 2 (<code>12</code>). ALU tính: <code>6 OR 12 = 14 (0x0000000E)</code>.",
        wires: ["w-rd1-alu", "w-rd2-mux", "w-mux-alu", "w-inst-aluctrl", "w-aluctrl-out"],
        blocks: ["blk-mux-alu", "blk-aluctrl", "blk-alu"]
      },
      {
        text: "<b>Giai đoạn 4 — MEM (Bỏ qua Data Memory):</b> Vì <code>MemRead=0</code> và <code>MemWrite=0</code>, kết quả <code>14</code> đi thẳng vòng qua RAM tới Mux MemtoReg.",
        wires: ["w-alu-wb"],
        blocks: []
      },
      {
        text: "<b>Giai đoạn 5 — WB (Ghi kết quả vào x4):</b> Mux <code>MemtoReg=0</code> chọn ngõ vào từ ALU (<code>14</code>) và <code>RegWrite=1</code> ghi vào <code>x4</code>. PC thành <code>0x0040100C</code>.",
        wires: ["w-wb-reg", "w-pc-next"],
        blocks: ["blk-mux-wb", "blk-reg", "blk-mux-pc"]
      }
    ]
  },
  {
    asm: "beq x4, x4, L1",
    pc: "0x0040100C",
    pc4: "0x00401010",
    hex: "0xFE420AE3",
    target: "0x00401000 (L1)",
    nextPc: "0x00401000 (Rẽ nhánh về L1)",
    bits: [
      { label: "imm[12|10:5]", val: "1 111111" },
      { label: "rs2 [24:20]", val: "00100 (x4)" },
      { label: "rs1 [19:15]", val: "00100 (x4)" },
      { label: "funct3 [14:12]", val: "000 (BEQ)" },
      { label: "imm[4:1|11]", val: "1010 1 (-12B)" },
      { label: "opcode [6:0]", val: "1100011 (0x63)" }
    ],
    ctrl: {
      Branch: "1",
      MemRead: "0",
      MemtoReg: "X",
      ALUOp: "01",
      MemWrite: "0",
      ALUSrc: "0",
      RegWrite: "0",
      ALUCtrl: "0110 (SUB)"
    },
    wires: {
      rsInfo: "rs1=x4(4), rs2=x4(4)",
      rd1: "14 (0x0000000E)",
      rd2: "14 (0x0000000E)",
      imm: "-12 (0xFFFFFFF4)",
      alu: "0 (14 - 14)",
      zero: "1 (Bằng nhau)",
      mem: "Không truy cập",
      wb: "PCSrc=1 → Nhảy về L1"
    },
    wireTable: [
      ["Địa chỉ lệnh hiện tại (PC)", "<code>0x0040100C</code>"],
      ["Mã lệnh Instruction [31-0]", "<code>0xFE420AE3</code>"],
      ["Read register 1 / Read register 2", "<code>rs1 = x4 (00100)</code> | <code>rs2 = x4 (00100)</code>"],
      ["Read data 1 / Read data 2", "<code>RD1 = 14</code> | <code>RD2 = 14</code>"],
      ["Imm Gen (Khoảng dịch nhánh)", "<code>0xFFFFFFF4</code> (<code>-12</code> byte)"],
      ["ALU result & Cờ Zero", "<code>14 - 14 = 0</code> → Cờ <code>Zero = 1</code>"],
      ["Add (Branch Target)", "<code>0x0040100C + (-12) = 0x00401000</code> (nhãn <code>L1</code>)"],
      ["Cổng AND (PCSrc)", "<code>Branch (1) AND Zero (1) = 1</code>"],
      ["Địa chỉ lệnh kế tiếp (Next PC)", "<code>0x00401000</code> (Lặp lại từ <code>L1</code>)"]
    ],
    regMemState: [
      { name: "PC", init: "0x0040100C", curr: "0x00401000 (L1)", note: "Rẽ nhánh ngược về L1 (PCSrc = 1)", changed: true },
      { name: "x4", init: "14 (0x0000000E)", curr: "14 (0x0000000E)", note: "So sánh x4 == x4 → Zero = 1", changed: false },
      { name: "x5", init: "6 (0x00000006)", curr: "6 (0x00000006)", note: "Không đổi", changed: false },
      { name: "x6", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không đổi", changed: false },
      { name: "x9", init: "0x10012004", curr: "0x10012004", note: "Không đổi", changed: false },
      { name: "Mem[0x10012000]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không đổi", changed: false },
      { name: "Mem[0x1001200C]", init: "12 (0x0000000C)", curr: "12 (0x0000000C)", note: "Không đổi", changed: false }
    ],
    stages: [
      {
        text: "<b>Giai đoạn 1 — IF (Nạp lệnh):</b> PC = <code>0x0040100C</code> đọc mã lệnh <code>0xFE420AE3</code>; bộ cộng tính <code>PC + 4 = 0x00401010</code>.",
        wires: ["w-pc-imem", "w-pc-add4", "w-4-add4"],
        blocks: ["blk-pc", "blk-imem", "blk-add4"]
      },
      {
        text: "<b>Giai đoạn 2 — ID (Giải mã & Đọc x4):</b> Control phát <code>Branch=1, ALUOp=01, ALUSrc=0, RegWrite=0</code>. Đọc hai toán hạng đều là <code>x4 = 14</code>; Imm Gen xuất <code>-12</code>.",
        wires: ["w-imem-out", "w-inst-ctrl", "w-inst-rs1", "w-inst-rs2", "w-inst-imm", "w-branch", "w-memread", "w-memtoreg", "w-aluop", "w-memwrite", "w-alusrc", "w-regwrite"],
        blocks: ["blk-ctrl", "blk-reg", "blk-imm"]
      },
      {
        text: "<b>Giai đoạn 3 — EX (So sánh & Tính địa chỉ L1):</b> ALU trừ <code>14 - 14 = 0</code> → cờ <code>Zero = 1</code>. Bộ cộng nhánh tính <code>0x0040100C + (-12) = 0x00401000 (L1)</code>.",
        wires: ["w-rd1-alu", "w-rd2-mux", "w-mux-alu", "w-inst-aluctrl", "w-aluctrl-out", "w-pc-addbr", "w-imm-addbr", "w-addbr-mux"],
        blocks: ["blk-mux-alu", "blk-aluctrl", "blk-alu", "blk-addbr"]
      },
      {
        text: "<b>Giai đoạn 4 — MEM (Quyết định rẽ nhánh):</b> Cổng AND nhận <code>Branch = 1</code> và <code>Zero = 1</code> → <code>PCSrc = 1</code>, điều khiển Mux chọn ngõ vào 1 (<code>0x00401000</code>).",
        wires: ["w-zero-and", "w-and-mux", "w-pc-next"],
        blocks: ["blk-and", "blk-mux-pc", "blk-pc"]
      },
      {
        text: "<b>Giai đoạn 5 — WB (Hoàn tất & Lặp về L1):</b> Không ghi thanh ghi (<code>RegWrite=0</code>). Giá trị <code>0x00401000</code> nạp vào PC, chương trình quay lại lệnh <code>lw x6, -4(x9)</code>!",
        wires: ["w-pc-next"],
        blocks: ["blk-pc"]
      }
    ]
  }
];

let currentInst = 0;
let currentStage = 0;
let loopCount = 1;
let autoTimer = null;
let stepDelay = 1400;

function renderDatapath() {
  const inst = programData[currentInst];
  const stage = inst.stages[currentStage];

  // Cập nhật nút chọn lệnh & bảng tổng hợp
  document.querySelectorAll(".inst-btn").forEach((btn, idx) => {
    btn.classList.toggle("active", idx === currentInst);
  });
  document.querySelectorAll("#summary-ctrl-body tr").forEach((tr, idx) => {
    tr.classList.toggle("row-active", idx === currentInst);
  });
  document.querySelectorAll(".stage-pill").forEach((pill, idx) => {
    pill.classList.toggle("active", idx === currentStage);
  });

  document.getElementById("loop-counter").textContent = `Vòng lặp chương trình: #${loopCount}`;

  // Dải bit 32-bit
  document.getElementById("bit-strip").innerHTML = inst.bits.map(b => `
    <div class="bit-box">
      <small>${b.label}</small>
      <strong>${b.val}</strong>
    </div>
  `).join("");

  // Giải thích giai đoạn hiện tại
  document.getElementById("stage-banner").innerHTML =
    `<b>Lệnh ${currentInst + 1}/4 (${inst.asm}):</b> ${stage.text}`;

  // Xóa và bật sáng dây + khối đang hoạt động
  document.querySelectorAll(".wire-data, .wire-ctrl").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".block-box, .block-ctrl").forEach(el => el.classList.remove("block-active"));

  stage.wires.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("active");
  });
  stage.blocks.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("block-active");
  });

  // Cập nhật nhãn động trực tiếp trên sơ đồ SVG
  document.getElementById("lbl-pc").textContent = `PC=${inst.pc}`;
  document.getElementById("lbl-pc4").textContent = `PC+4=${inst.pc4}`;
  document.getElementById("lbl-inst").textContent = inst.hex;
  document.getElementById("lbl-next-pc").textContent = `Next PC = ${inst.nextPc}`;

  document.getElementById("lbl-branch").textContent = `Branch=${inst.ctrl.Branch}`;
  document.getElementById("lbl-memread").textContent = `MemRead=${inst.ctrl.MemRead}`;
  document.getElementById("lbl-memtoreg").textContent = `MemtoReg=${inst.ctrl.MemtoReg}`;
  document.getElementById("lbl-aluop").textContent = `ALUOp=${inst.ctrl.ALUOp}`;
  document.getElementById("lbl-memwrite").textContent = `MemWrite=${inst.ctrl.MemWrite}`;
  document.getElementById("lbl-alusrc").textContent = `ALUSrc=${inst.ctrl.ALUSrc}`;
  document.getElementById("lbl-regwrite").textContent = `RegWrite=${inst.ctrl.RegWrite}`;
  document.getElementById("lbl-aluctrl").textContent = `ALUCtrl=${inst.ctrl.ALUCtrl.split(" ")[0]}`;

  document.getElementById("lbl-rs").textContent = inst.wires.rsInfo;
  document.getElementById("lbl-rd1").textContent = `RD1=${inst.wires.rd1}`;
  document.getElementById("lbl-rd2").textContent = `RD2=${inst.wires.rd2}`;
  document.getElementById("lbl-imm").textContent = `Imm=${inst.wires.imm.split(" ")[0]}`;
  document.getElementById("lbl-target").textContent = `Target=${inst.target}`;
  document.getElementById("lbl-alu").textContent = `ALU=${inst.wires.alu}`;
  document.getElementById("lbl-zero").textContent = `Zero=${inst.wires.zero.split(" ")[0]}`;
  document.getElementById("lbl-mem").textContent = `Mem=${inst.wires.mem.split(" ")[0]}`;
  document.getElementById("lbl-wb").textContent = inst.wires.wb;

  // Cập nhật 2 bảng bên dưới
  document.getElementById("wire-values-body").innerHTML = inst.wireTable.map(r => `
    <tr>
      <td style="text-align:left"><b>${r[0]}</b></td>
      <td style="text-align:left">${r[1]}</td>
    </tr>
  `).join("");

  document.getElementById("reg-mem-body").innerHTML = inst.regMemState.map(s => `
    <tr class="${s.changed ? "row-updated" : ""}">
      <td><b>${s.name}</b></td>
      <td><code>${s.init}</code></td>
      <td><code>${s.curr}</code></td>
      <td style="text-align:left">${s.note}</td>
    </tr>
  `).join("");
}

function selectInstruction(index) {
  stopAutoPlay();
  currentInst = index;
  currentStage = 0;
  renderDatapath();
}

function nextStage() {
  const inst = programData[currentInst];
  if (currentStage < inst.stages.length - 1) {
    currentStage++;
  } else {
    // Hết 5 giai đoạn của lệnh hiện tại -> chuyển sang lệnh kế tiếp
    if (currentInst < programData.length - 1) {
      currentInst++;
    } else {
      // Lệnh beq x4, x4, L1 nhảy vòng lặp vô hạn về lệnh 0 (L1)
      currentInst = 0;
      loopCount++;
    }
    currentStage = 0;
  }
  renderDatapath();
}

function prevStage() {
  stopAutoPlay();
  if (currentStage > 0) {
    currentStage--;
  } else {
    if (currentInst > 0) {
      currentInst--;
    } else {
      currentInst = programData.length - 1;
      if (loopCount > 1) loopCount--;
    }
    currentStage = programData[currentInst].stages.length - 1;
  }
  renderDatapath();
}

function toggleAutoPlay() {
  const btn = document.getElementById("btn-auto");
  if (autoTimer) {
    stopAutoPlay();
  } else {
    btn.textContent = "⏸ Tạm dừng mô phỏng";
    btn.classList.remove("btn-success");
    btn.classList.add("btn-warning");
    autoTimer = setInterval(nextStage, stepDelay);
  }
}

function stopAutoPlay() {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
  }
  const btn = document.getElementById("btn-auto");
  if (btn) {
    btn.textContent = "▶ Tự chạy toàn chương trình";
    btn.classList.remove("btn-warning");
    btn.classList.add("btn-success");
  }
}

function updateSpeed() {
  stepDelay = Number(document.getElementById("speed-select").value);
  if (autoTimer) {
    stopAutoPlay();
    toggleAutoPlay();
  }
}

function resetAll() {
  stopAutoPlay();
  currentInst = 0;
  currentStage = 0;
  loopCount = 1;
  renderDatapath();
}

// Phím tắt thuyết trình: Mũi tên trái/phải & Space
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") {
    stopAutoPlay();
    nextStage();
  } else if (e.key === "ArrowLeft") {
    prevStage();
  } else if (e.key === " ") {
    e.preventDefault();
    toggleAutoPlay();
  }
});

window.addEventListener("DOMContentLoaded", () => {
  renderDatapath();
});