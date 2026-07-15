FROM golang:1.22-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 GOOS=linux go build -o /out/server ./cmd/server

FROM alpine:3.19
RUN adduser -D -H appuser
COPY --from=build /out/server /usr/local/bin/server
RUN chmod 755 /usr/local/bin/server 
USER appuser
EXPOSE 8080
ENTRYPOINT ["/usr/local/bin/server"]
