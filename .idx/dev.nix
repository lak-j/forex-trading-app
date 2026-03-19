{ pkgs, ... }: {
  channel = "stable-24.11";

  packages = [
    pkgs.nodejs_22
    pkgs.python311Full  # Full Python with pip & setuptools
  ];

  env = {};

  idx = {
    extensions = [
      "google.gemini-cli-vscode-ide-companion"
    ];

    workspace = {
      onCreate = {
        npm-install = "npm i --no-audit --no-progress --timing";
        default.openFiles = [ "src/App.jsx" "backend/main.py" ];
      };
      onStart = {
        backend = "python3 backend/main.py";
      };
    };

    previews = {
      enable = true;
      previews = {
        web = {
          command = ["npm" "run" "dev" "--" "--port" "$PORT" "--host" "0.0.0.0"];
          manager = "web";
        };
        backend = {
          command = ["python3" "backend/main.py"];
          manager = "web";
        };
      };
    };
  };
}