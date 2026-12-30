# Architecture

- client: Web client.
- server: Main application authority.
- ai-service: Independent numerical analysis service.
- blockchain: Document fingerprint contract workspace.

~~~mermaid
flowchart LR
  Client --> API
  API --> Database
  API --> PrivateStorage
  API --> Analytics
  API --> Registry
~~~

Only selected services are generated; optional nodes show extension boundaries. Never put business authorization only in the client.
