# GIAI ĐOẠN 1: BUILD - Đóng gói tất cả mã nguồn và tạo ra tệp tĩnh
FROM node:20-alpine AS build

WORKDIR /app

# Sao chép file package.json và cài đặt dependencies trước
COPY package.json package-lock.json ./
RUN npm install

# Sao chép mã nguồn và cấu hình còn lại
COPY . .

# Chạy lệnh build (Đã xác nhận thành công ở bước trước)
RUN npm run build 


# GIAI ĐOẠN 2: RUNTIME - Sử dụng Nginx để phục vụ tệp tĩnh
FROM nginx:stable-alpine AS final

# Xóa nội dung mặc định của Nginx để đảm bảo không bị lẫn lộn
RUN rm -rf /usr/share/nginx/html/*

# Sao chép file cấu hình Nginx tùy chỉnh
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Sao chép các tệp build từ giai đoạn 'build' vào thư mục web root của Nginx
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]