# Etap 1: Budowanie aplikacji front-end
FROM node:18-alpine AS builder

# Ustaw katalog roboczy w kontenerze
WORKDIR /app

# Skopiuj pliki z zależnościami
COPY package.json package-lock.json ./

# Zainstaluj zależności
RUN npm install

# Skopiuj resztę plików aplikacji
COPY . .

# Zbuduj aplikację React
RUN npm run build

# Etap 2: Serwowanie gotowych plików za pomocą prostego serwera Node.js
FROM node:18-alpine

# Ustaw katalog roboczy
WORKDIR /app

# Skopiuj pliki produkcyjne (skompresowane) z poprzedniego etapu
COPY --from=builder /app/dist .

# Zainstaluj pakiet do serwowania statycznych plików
RUN npm install -g serve

# Uruchom serwer na porcie 8080
CMD ["serve", "-s", "-l", "8080"]