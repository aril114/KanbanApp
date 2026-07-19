# How to deploy using minikube

Start minikube

`minikube start`

Prepare the environmental variables

`eval $(minikube -p minikube docker-env)`

Copy `kubernetes/default.conf` to `KanbanApp.Frontend/nginx/default.conf` with overwriting

Build the docker images from the root of the project

`docker build -t kanbanapp.backend:v1 . -f KanbanApp.WebAPI/Dockerfile`

`docker build -t kanbanapp.frontend:v1 KanbanApp.Frontend/`

Run the application

`kubectl apply -f kubernetes/backend-deployment.yaml`

`kubectl apply -f kubernetes/backend-service.yaml`

`kubectl apply -f kubernetes/frontend-deployment.yaml`

`kubectl apply -f kubernetes/frontend-service.yaml`

Frontend expects a fixed backend address: `localhost:5196`.
Backend expects a fixed frontend address: `localhost:4200`.
The following command will forward the ports to make the app usable
from a browser:

`kubectl port-forward svc/frontend 4200:80 5196:5196`.

Now, you can open a browser at `http://localhost:4200` to use the app. 