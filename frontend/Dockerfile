# Base image for building the React app
FROM node:20 AS builder
WORKDIR /app

# Copy package files and install dependencies
COPY app/package.json app/package-lock.json ./
RUN npm install

# Copy the entire React application
COPY app ./

# Build the React app with increased memory limit
ENV NODE_OPTIONS=--max_old_space_size=4096
RUN npm run build

# Use nginx to serve the built React app
FROM nginx:alpine

# Copy the build output to the nginx public directory
COPY --from=builder /app/build /usr/share/nginx/html

# Replace the default nginx config to support React client-side routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
