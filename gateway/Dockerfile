FROM golang:1.21-alpine
WORKDIR /app

# Download dependensi
COPY go.mod ./
RUN go mod download

# Build binary
COPY . .
RUN go build -o main .

# Execute
CMD ["./main"]
