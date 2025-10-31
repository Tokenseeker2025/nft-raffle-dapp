# Solana DApp Development Setup Guide

## Prerequisites Required

### 1. Node.js and npm
- Download and install Node.js from: https://nodejs.org/
- Choose the LTS version (recommended)
- This will also install npm (Node Package Manager)

### 2. Rust Programming Language
- Install Rust from: https://rustup.rs/
- Run the installer and follow the instructions
- This is required for Solana program development

### 3. Solana CLI Tools
- After installing Rust, install Solana CLI:
```bash
sh -c "$(curl -sSfL https://release.solana.com/v1.18.22/install)"
```

### 4. Anchor Framework
- After Node.js and Rust are installed:
```bash
npm install -g @coral-xyz/anchor-cli
```

### 5. Git (if not already installed)
- Download from: https://git-scm.com/

## Verification Commands
After installation, verify everything is working:
```bash
node --version
npm --version
rustc --version
cargo --version
solana --version
anchor --version
```

## Next Steps
Once all prerequisites are installed, we can:
1. Initialize the Anchor workspace
2. Create the Solana program
3. Set up the frontend application
4. Connect everything together

Please install these prerequisites and then let me know when you're ready to continue!