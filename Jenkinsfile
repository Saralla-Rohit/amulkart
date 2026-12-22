pipeline {
    agent any

    tools {
        maven 'maven3'
    }

    environment {
        REPO_URL        = 'https://github.com/Saralla-Rohit/amulkart'
        BRANCH          = 'main'
        BACKEND_IMAGE   = 'callmee6/amulkart-backend'
        FRONTEND_IMAGE  = 'callmee6/amulkart-frontend'
        IMAGE_TAG       = 'latest'
        BACKEND_DEPLOY  = 'amulkart-backend'
        FRONTEND_DEPLOY = 'amulkart-frontend'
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
                sh "docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ./frontend"
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([string(credentialsId: 'dockerhub-pwd', variable: 'dockerhubpwd')]) {
                    sh '''
                        echo "$dockerhubpwd" | docker login -u callmee6 --password-stdin
                        docker push ${BACKEND_IMAGE}:${IMAGE_TAG}
                        docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}
                        docker logout
                    '''
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                withCredentials([file(credentialsId: 'k8sconfig', variable: 'KUBECONFIG')]) {
                    sh '''
                        kubectl apply -f k8s/
                        kubectl rollout restart deployment/${BACKEND_DEPLOY} deployment/${FRONTEND_DEPLOY}
                        kubectl rollout status deployment/${BACKEND_DEPLOY} --timeout=120s
                        kubectl rollout status deployment/${FRONTEND_DEPLOY} --timeout=120s
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f || true'
        }
    }
}