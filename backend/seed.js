require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem vai trò và quyền của vai trò"],
  ["roles:create", "Tạo vai trò"],
  ["roles:update", "Sửa vai trò, thay bộ quyền của vai trò"],
  ["roles:delete", "Xóa vai trò"],
  ["roles:assign", "Gán / gỡ vai trò cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({
  code,
  resource: code.split(":")[0],
  action: code.split(":")[1],
  description,
}));

const ROLES = [
  {
    code: "super-admin",
    name: "Quản trị viên tối cao",
    description: "Toàn quyền quản trị hệ thống",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    description: "Quản lý tài khoản và gán vai trò trong phạm vi quyền",
    isSystem: true,
    permissions: [
      "users:read",
      "users:create",
      "users:update",
      "roles:read",
      "roles:assign",
      "permissions:read",
    ],
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    description: "Chỉ xem người dùng, vai trò và danh mục quyền",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  {
    code: "member",
    name: "Thành viên",
    description: "Người dùng thường, chỉ xem hồ sơ của chính mình",
    isSystem: true,
    permissions: [],
  },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Vai trò tùy chỉnh hỗ trợ xem danh sách người dùng và vai trò",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

// Lưu ý: Cập nhật lại tên và email thật của thành viên nhóm BTL và các bạn ngồi xung quanh trước khi nộp!
const USERS = [
  // 1. Bản thân ở vị trí đầu tiên (super-admin)
  {
    email: "20235367@sis.hust.edu.vn",
    fullName: "Nguyễn Hoàng Long",
    phone: "+84901234567",
    password: "Admin@2026",
    roles: ["super-admin"],
  },
  // 2. Các thành viên trong nhóm BTL (ít nhất 1 user-manager, 1 auditor, 1 người mang role tự tạo)
  {
    email: "20235001@sis.hust.edu.vn",
    fullName: "Nguyễn Minh Anh",
    phone: "+84902345678",
    password: "Manager@2026",
    roles: ["user-manager"],
  },
  {
    email: "20235002@sis.hust.edu.vn",
    fullName: "Trần Đức Huy",
    phone: "+84903456789",
    password: "Auditor@2026",
    roles: ["auditor"],
  },
  {
    email: "20235003@sis.hust.edu.vn",
    fullName: "Lê Thu Trang",
    phone: "+84904567890",
    password: "Member@2026",
    roles: ["tro-giang"],
  },
  // 3. Các bạn ngồi xung quanh (member)
  {
    email: "20235004@sis.hust.edu.vn",
    fullName: "Phạm Quốc Bảo",
    phone: "+84905678901",
    password: "Member@2026",
    roles: ["member"],
  },
  {
    email: "20235005@sis.hust.edu.vn",
    fullName: "Vũ Hoàng Nam",
    phone: "+84906789012",
    password: "Member@2026",
    roles: ["member"],
  },
  {
    email: "20235006@sis.hust.edu.vn",
    fullName: "Đặng Khánh Linh",
    phone: null,
    password: "Member@2026",
    roles: ["member"],
  },
  // 4. Tài khoản riêng cho giảng viên chấm bài online (mục 1.2 báo cáo)
  {
    email: "gv.admin@sis.hust.edu.vn",
    fullName: "Giảng viên Super Admin",
    phone: "+84911111111",
    password: "GvAdmin@2026",
    roles: ["super-admin"],
  },
  {
    email: "gv.manager@sis.hust.edu.vn",
    fullName: "Giảng viên User Manager",
    phone: "+84912222222",
    password: "GvManager@2026",
    roles: ["user-manager"],
  },
  {
    email: "gv.auditor@sis.hust.edu.vn",
    fullName: "Giảng viên Auditor",
    phone: "+84913333333",
    password: "GvAuditor@2026",
    roles: ["auditor"],
  },
  {
    email: "gv.member@sis.hust.edu.vn",
    fullName: "Giảng viên Member",
    phone: "+84914444444",
    password: "GvMember@2026",
    roles: ["member"],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([
      Permission.deleteMany({}),
      Role.deleteMany({}),
      User.deleteMany({}),
    ]);
    await Promise.all([Permission.init(), Role.init(), User.init()]);

    await Permission.insertMany(PERMISSIONS);
    const roles = await Role.insertMany(ROLES);
    const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));

    for (const u of USERS) {
      await User.create({
        email: u.email,
        fullName: u.fullName,
        phone: u.phone ?? null,
        passwordHash: await bcrypt.hash(u.password, 10),
        status: u.status || "active",
        roles: u.roles.map((code) => roleId[code]),
      });
    }

    console.log(
      `Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role, ${USERS.length} người dùng.`
    );
  } catch (err) {
    console.error("Seed error:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
