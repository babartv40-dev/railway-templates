FROM node:20.20.2-alpine

WORKDIR /app

COPY package.json .
RUN npm install

COPY config ./config
COPY entrypoint.sh create-admin.mjs ./
RUN chmod +x entrypoint.sh

RUN mkdir -p extensions media public
COPY translations ./translations
COPY themes ./themes
COPY extensions ./extensions
RUN npx evershop build
RUN npx evershop user:create --email "${ADMIN_EMAIL}" --password "${ADMIN_PASSWORD}" --name "Admin" || true

EXPOSE 3000

CMD ["./entrypoint.sh"]
