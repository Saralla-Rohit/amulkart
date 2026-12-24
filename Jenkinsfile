pipeline {
    agent any

    tools {
        maven 'maven3'
    }

    parameters {
        choice(
            name: 'ENV',
            choices: ['dev', 'qa', 'prod'],
            description: 'Select target environment to build and deploy'
        )
    }

    environment {
        REPO_URL        = 'https://github.com/Saralla-Rohit/amulkart'
        BRANCH          = 'main'
        BACKEND_IMAGE   = 'callmee6/amulkart-backend'
        FRONTEND_IMAGE  = 'callmee6/amulkart-frontend'
        IMAGE_TAG       = "${params.ENV}"
        BACKEND_DEPLOY  = 'amulkart-backend'
        FRONTEND_DEPLOY = 'amulkart-frontend'
        K8S_NAMESPACE   = 'amulkart'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scmGit(
                    branches: [[name: "*/${BRANCH}"]],
                    extensions: [],
                    userRemoteConfigs: [[url: "${REPO_URL}"]]
                )
            }
        }

        stage('Build Backend Maven') {
            steps {
                dir('backend') {
                    sh 'mvn clean package -DskipTests'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} ./backend"
                sh """
                    if [ "${IMAGE_TAG}" = "prod" ]; then
                        docker build \
                            --build-arg VITE_API_ORIGIN=https://amulkart-backend.rohitnet.dpdns.org \
                            --build-arg VITE_API_URL=https://amulkart-backend.rohitnet.dpdns.org/api \
                            -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ./frontend
                    else
                        docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ./frontend
                    fi
                """
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([string(credentialsId: 'dockerhub-pwd', variable: 'dockerhubpwd')]) {
                    sh 'printf "%s" "$dockerhubpwd" | tr -d "[:space:]" | docker login -u callmee6 --password-stdin'
                    sh "docker push ${BACKEND_IMAGE}:${IMAGE_TAG}"
                    sh "docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}"
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withCredentials([file(credentialsId: "amulkart-${IMAGE_TAG}-secret", variable: 'K8S_SECRET_FILE')]) {
                    sh """
                        cp "\$K8S_SECRET_FILE" k8s-secret-temp.yaml
                        sed -e 's/:dev/:${IMAGE_TAG}/g' -e 's/IfNotPresent/Always/g' k8s/base/backend-deployment.yaml > k8s-backend-temp.yaml
                        sed -e 's/:dev/:${IMAGE_TAG}/g' -e 's/IfNotPresent/Always/g' k8s/base/frontend-deployment.yaml > k8s-frontend-temp.yaml
                    """
                    kubernetesDeploy(
                        configs: "k8s-secret-temp.yaml, k8s/overlays/${IMAGE_TAG}/configmap.yaml, k8s-backend-temp.yaml, k8s-frontend-temp.yaml",
                        kubeconfigId: 'k8sconfig'
                    )
                }
            }
        }
    }

    post {
        always {
            sh 'rm -f k8s-secret-temp.yaml k8s-backend-temp.yaml k8s-frontend-temp.yaml || true'
            sh 'docker logout || true'
            sh 'docker image prune -f || true'
        }
    }
}