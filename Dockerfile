# Keep the repository-root Docker build workflow working after the backend move.
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY backend/target/amulkart-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
