"""
Script to generate Python gRPC code from proto files.
Run this script whenever you modify the .proto files.
"""
import subprocess
import os
import sys
from pathlib import Path

# Get the backend directory
backend_dir = Path(__file__).parent
protos_dir = backend_dir / "protos"
generated_dir = backend_dir / "generated"

# Ensure generated directory exists
generated_dir.mkdir(exist_ok=True)

# Find all proto files
proto_files = list(protos_dir.glob("*.proto"))

if not proto_files:
    print("No .proto files found in protos/ directory")
    exit(1)

for proto_file in proto_files:
    print(f"Generating code for {proto_file.name}...")
    
    # Generate Python code from proto file
    # -I: import path for proto files
    # --python_out: output directory for pb2 files
    # --grpc_python_out: output directory for pb2_grpc files
    # --pyi_out: generate type stubs (optional)
    # Use the current interpreter to ensure the active virtualenv is used
    cmd = [
        sys.executable, "-m", "grpc_tools.protoc",
        f"-I{protos_dir}",
        f"--python_out={generated_dir}",
        f"--grpc_python_out={generated_dir}",
        str(proto_file)
    ]
    
    try:
        subprocess.run(cmd, check=True)
        print(f"✓ Successfully generated code for {proto_file.name}")
    except subprocess.CalledProcessError as e:
        print(f"✗ Error generating code for {proto_file.name}: {e}")
        exit(1)
    except FileNotFoundError:
        print("✗ Error: grpc_tools.protoc not found. Make sure grpcio-tools is installed.")
        print("  Run: pip install grpcio-tools")
        exit(1)

# Fix imports in generated _grpc.py files to use relative imports
print("\nFixing imports in generated files...")
for grpc_file in generated_dir.glob("*_grpc.py"):
    try:
        with open(grpc_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace absolute import with relative import
        # Pattern: import service_pb2 as service__pb2
        # Replace with: from . import service_pb2 as service__pb2
        import re
        pattern = r'^import (\w+_pb2) as (\w+__pb2)$'
        replacement = r'from . import \1 as \2'
        
        new_content = re.sub(pattern, replacement, content, flags=re.MULTILINE)
        
        if new_content != content:
            with open(grpc_file, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"  ✓ Fixed imports in {grpc_file.name}")
        else:
            print(f"  ✓ {grpc_file.name} already has correct imports")
    except Exception as e:
        print(f"  ⚠ Warning: Could not fix imports in {grpc_file.name}: {e}")

print("\n✓ All proto files generated successfully!")
print(f"Generated files are in: {generated_dir}")

