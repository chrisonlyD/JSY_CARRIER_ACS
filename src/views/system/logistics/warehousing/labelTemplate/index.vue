<template>
  <div class="app-container">
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
        >增加模板标签</el-button>
      </el-col>
<!--      <el-col :span="1.5">-->
<!--        <el-button-->
<!--          type="primary"-->
<!--          plain-->
<!--          icon="el-icon-plus"-->
<!--          size="mini"-->
<!--          @click="handleAdd1"-->
<!--        >直接打印标签</el-button>-->
<!--      </el-col>-->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>
    <el-table v-loading="loading" :data="templateList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="标签模板名称" align="center" prop="labelTitle" min-width="200px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.labelTitle }}</a>
        </template>
        </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="tbMaterials.materialName"  min-width="250px"/>
      <el-table-column label="规格型号" align="center" prop="tbMaterials.materialSpecification" />
      <el-table-column label="单位" align="center" prop="materialUnit" />
      <el-table-column label="初始数量" align="center" prop="materialNum" />
      <el-table-column label="模板描述" align="center" prop="templateDesc" />
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改标签模板对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" >生成标签模板</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button  v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"  @click="handleDelete()" >删除</el-button>
          <el-button v-if="dflag" type="primary" icon="el-icon-printer" size="mini" @click="btnClickPrint">打印标签</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px" >
        <el-row :gutter="20">
          <el-col :span="12">
          <el-form-item label="标签模板名称" prop="labelTitle" label-width="120px">
            <el-input v-model="form.labelTitle" placeholder="请输入标签模板名称" style="width:240px" />
          </el-form-item>
            </el-col>
            <el-col :span="12">
            <el-form-item label="物料编号" prop="materialCode" label-width="120px">
              <el-input v-model="form.materialCode"   placeholder="请选择物料" style="width:150px" disabled/>
              <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini" @click="handleAddLabel" >选择物料</el-button>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="单位" prop="materialUnit" label-width="120px">
            <el-input v-model="form.materialUnit" placeholder="请输入单位" style="width:240px" />
        </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料名称" prop="materialName" label-width="120px">
              <el-input v-model="form.materialName"  placeholder="请选择物料" disabled style="width:240px" />
            </el-form-item>
          </el-col>


        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
          <el-form-item label="模板描述" prop="templateDesc" label-width="120px">
            <el-input v-model="form.templateDesc" placeholder="请模板描述" style="width:240px" />
          </el-form-item>
            </el-col>
          <el-col :span="12">
          <el-form-item label="初始数量" prop="materialNum" label-width="120px">
            <el-input v-model="form.materialNum" placeholder="请输入数量" style="width:240px" />
          </el-form-item>
            </el-col>
          </el-row>
      </el-form>
    </el-dialog>


    <el-dialog center :title="title1" :visible.sync="open1" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>

      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
          :disabled="single">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial" height="300">
        <el-table-column type="selection" label="序号" width="100" align="center" />
        <el-table-column label="物料NO" align="center" prop="materialCode" />
        <el-table-column label="物料名称" align="center" prop="materialName" />
        <el-table-column label="规格型号" align="center" prop="materialSpecification" />
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="handleSelectionChangeMaterial" />
    </el-dialog>
    <div id="printDIV" style="display:none">
     <span id="qrCodeImgId" ref="qrCodeImg" style="float:left"></span>
     物料NO: {{form.materialCode}}<br>
     物料名称: {{form.materialName}}<br>
     初始数量: {{form.materialNum}}<br>
     单位：{{form.materialUnit}}<br>
    </div>
  </div>
</template>

<script>
import { listTemplate, getTemplate, delTemplate, addTemplate, updateTemplate } from "@/api/system/logistics/warehousing/template";
import {  SelectionChangeMaterial} from "@/api/system/sale/demand";
import { getLodop } from "@/api/system/LodopFuncs";
import QRCode from "qrcodejs2"



export default {
  name: "LabelTemplate",
  data() {
    return {
      currentDataId: null,
      showFlag:true,
      addFlag:true,
      dflag:true,
      // 遮罩层
      loading: true,
      loadingTable:true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      multiple1:true,
      materialList: [],
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      totalMaterial:0,
      // 标签模板表格数据
      templateList: [],
      // 弹出层标题
      title: "",
      title1: "",
      // 是否显示弹出层
      open: false,
      open1: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        templateCode: null,
        labelTitle: null,
        materialCode: null,
        materialUnit: null,
        materialNum: null,
        templateDesc: null,
        status: null,
        companyId: null
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        labelTitle: [
          { required: true, message: "标签模板名称不能为空", trigger: "blur" }
        ],
        materialCode: [
          { required: true, message: "物料编号不能为空", trigger: "blur" }
        ],
        materialNum: [
          { required: true, message: "初始数量不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 查询标签模板列表 */
    getList() {
      this.loading = true;
      listTemplate(this.queryParams).then(response => {
        this.templateList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();

    },
    cancelMaterial() {
      this.open1 = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;

    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        templateCode: null,
        labelTitle: null,
        materialCode: null,
        materialUnit: null,
        materialNum: null,
        templateDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        multipleSelection:[]
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.dflag=false,
      this.showFlag = false;
      this.addFlag=true;
      this.reset();
      this.open = true;
      this.title = "添加标签模板";
    },
    //     /** 标签打印按钮操作 */
    //     handleAdd1() {
    //   this.dflag=true,
    //   this.showFlag = false;
    //   this.addFlag=false;
    //   this.reset();
    //   this.open = true;
    //   this.title = "打印标签";
    // },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dflag=true,
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = id;
      getTemplate(id).then(response => {
        this.form = response.data;
        this.form.materialName=response.data.tbMaterials.materialName;
        this.open = true;
        this.title = "修改标签模板";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateTemplate(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addTemplate(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },

    //新增页面添加包材操作按钮
    handleAddLabel() {
      this.open1 = true;
      this.title1 = "选择物料";
      this.handleSelectionChangeMaterial();
    },
        //新增页面添加物料按钮表格数据多选框状态改变
      handMaterial(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
      this.single = selection.length !== 1
    },
        //查询新增页面添加物料按钮表格搜索
        handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleSelectionChangeMaterial();
    },
   // 查询新增页面添加物料按钮表格中的数据
   handleSelectionChangeMaterial() {
    this.loadingTable = true;
    SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable = false;

      });
    },
    /** 新增页面添加物料按钮表格确定按钮 */
    submitFormMaterial() {
      for (var i = 0; i < this.form.multipleSelection.length; i++) {
        this.form.materialCode=this.form.multipleSelection[i].materialCode;
        this.form.materialName=this.form.multipleSelection[i].materialName;

      }
      this.$modal.msgSuccess("选择物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection = [];
      this.open1 = false;

    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除').then(function() {
        return delTemplate(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => {});
    },
    //打印
    btnClickPrint(){
      this.creatQrCode()
      setTimeout(this.btnClickPrint2, 50);
    },
    btnClickPrint2(){
      this.$refs["form"].validate(valid => {
        if (valid) {
      // this.creatQrCode()
      const LODOP = getLodop()
      if (LODOP) {
        var strBodyStyle = '<style>'
        strBodyStyle += '</style>' //设置打印样式
         var strFormHtml = strBodyStyle + '<body>' +document.getElementById('printDIV').innerHTML + '</body>'   //获取打印内容
        LODOP.PRINT_INIT('')  //初始化
        LODOP.SET_PRINT_PAGESIZE(1, 0, 0, 'A4')  //设置横向
        LODOP.ADD_PRINT_HTM('1%', '1%', '98%', '98%', strFormHtml)    //设置打印内容
        LODOP.SET_PREVIEW_WINDOW(2, 0, 0, 800, 600, '')  //设置预览窗口模式和大小
        LODOP.PREVIEW()
       // LODOP.PREVIEW("_winopen:_blank");
        document.getElementById("qrCodeImgId").innerHTML=''
      }
    }
      })
        return Promise.resolve("printOver")
    },
    async creatQrCode() {
        var qrcode = new QRCode(this.$refs.qrCodeImg, {
            text:"1&"+this.form.materialCode+"&"+this.form.materialName+"&"+this.form.materialNum+"&"+this.form.materialUnit, // 需要转换为二维码的内容
            width: 100,
            height: 100,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
        })
        return Promise.resolve()
    },


	}

};
</script>



