FROM node:20 AS builder
WORKDIR /app

# העתקת קבצי package
COPY app/package.json app/package-lock.json ./
RUN npm install

# העתקת כל האפליקציה
COPY app ./
RUN npm run build

# שלב nginx
FROM nginx:alpine

# העתקת קבצי React הבנויים
COPY --from=builder /app/build /usr/share/nginx/html

# הגדרת nginx שתומכת ב-React routes
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
