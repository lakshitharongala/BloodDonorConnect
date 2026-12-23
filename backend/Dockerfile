FROM tomcat:9.0-jdk17-temurin

WORKDIR /usr/local/tomcat

COPY src/main/webapp/ webapps/BloodDonorConnect/

COPY src/main/java/ /tmp/java/

RUN mkdir -p webapps/BloodDonorConnect/WEB-INF/classes && \
    find /tmp/java -name "*.java" > /tmp/sources.txt && \
    javac -encoding UTF-8 \
    -cp "lib/*:webapps/BloodDonorConnect/WEB-INF/lib/*" \
    -d webapps/BloodDonorConnect/WEB-INF/classes \
    @/tmp/sources.txt

EXPOSE 8080

CMD ["catalina.sh", "run"]