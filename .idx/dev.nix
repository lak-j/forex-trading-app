{ pkgs, ... }: {
  channel = "stable-24.11";

  packages = [
    pkgs.nodejs_22
    pkgs.python311Full
    pkgs.python311Packages.pip
  ];

  env = {
    VITE_IDX_WORKSPACE_NAME = "$IDX_WORKSPACE_NAME";
  };

  idx = {
    extensions = [
      "google.gemini-cli-vscode-ide-companion"
    ];

    workspace = {
      onCreate = {
        npm-install = "npm install";
        pip-install = ''
          python -m venv backend/venv
          source backend/venv/bin/activate
          pip install flask flask-cors
        '';
        default.openFiles = [ "src/App.jsx" "backend/main.py" ];
      };

      onStart = {
        backend = "source backend/venv/bin/activate && python backend/main.py";
      };
    };

    previews = {
      enable = true;
      previews = {
        web = {
          command = [
            "npm" "run" "dev" "--" "--host" "0.0.0.0" "--port" "$PORT"
          ];
          manager = "web";
        };
      };
    };
  };
}